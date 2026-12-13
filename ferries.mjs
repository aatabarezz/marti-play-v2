import {CatmullRomCurve3, Vector3} from 'three';
import {goldenHornTimes,besiktasTimes} from './ferry-times.mjs';

export const ferryLines = [
  {
    name: 'Kadıköy – Karaköy – Eminönü',
    operator: 'Şehir Hatları',
    vessel: 'Paşabahçe',
    points: [[3080,2370],[2910,2410],[2620,2310],[2440,2260],[1710,1560],[970,560],[620,-330],[-170,-474],[-600,-590],[-748,-519],[-744,-430],[-530,-424],[190,-350],[853,84],[1480,1100],[2510,2300],[2980,2460]]
  },
  {
    name: 'Kadıköy – Beşiktaş',
    operator: 'Şehir Hatları',
    vessel: 'Barış Manço',
    points: [[3030,2540],[2900,2440],[2630,2350],[1800,1650],[1130,650],[1090,-290],[1620,-910],[1910,-1740],[1920,-2500],[1850,-2690],[1730,-2610],[1760,-2240],[1750,-1560],[1510,-980],[1020,-310],[1040,690],[1630,1680],[2390,2320],[2590,2390],[2870,2450],[2980,2560]]
  },
  {
    name: 'Üsküdar – Beşiktaş',
    operator: 'Dentur Avrasya',
    vessel: 'Yolcu motoru',
    points: [[2530,-1470],[2370,-1590],[2180,-2000],[2070,-2530],[1990,-2780],[1910,-2740],[1960,-2440],[2050,-2050],[2270,-1590],[2460,-1410]]
  }
];

export function ferryCurve(line) {
  const curve = new CatmullRomCurve3(line.points.map(([x,z])=>new Vector3(x,0,z)),true);
  curve.arcLengthDivisions = 600;
  return curve;
}

const daySeconds=86400;
const dwell=600;
const cruiseSpeed=9.3*1852/3600;
const istanbulClock=new Intl.DateTimeFormat('en-GB',{
  timeZone:'Europe/Istanbul',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',
  weekday:'short', month:'2-digit', day:'2-digit'
});
const fixedHolidays=new Set(['01-01','04-23','05-01','05-19','07-15','08-30','10-29']);

function clockSeconds(time,serviceDay=false) {
  const [hour,minute]=time.split(':').map(value=>Number.parseInt(value,10));
  return (hour+(serviceDay&&hour<4?24:0))*3600+minute*60;
}

function ringTimes(first,last) {
  const end=clockSeconds(last,true);
  const rows=[];
  for(let time=clockSeconds(first);time<end;time+=900) rows.push(time);
  if(end-rows.at(-1)<300) rows.pop();
  return [...rows,end];
}

function berthDistances(curve) {
  const count=curve.points.length;
  const lengths=curve.getLengths(count*200);
  const scale=curve.getLength()/lengths.at(-1);
  return Array.from({length:count+1},(_,index)=>lengths[index*200]*scale);
}

function tripSchedule(index, distances, weekend, holiday) {
  const saturday=weekend==='Sat', sunday=weekend==='Sun';
  const schedules=index===0?goldenHornTimes:index===1?besiktasTimes:null;
  const stops=index===0?[[0,8,10],[8,10,distances.length-1]]:
    index===1?[[0,9],[9,distances.length-1]]:[[0,4],[4,distances.length-1]];
  const schedule=schedules?.map(rows=>rows.map(row=>row.split('/'))) || [
    ringTimes(sunday||holiday?'06:20':'06:10','00:45').map(second=>[second]),
    ringTimes(sunday||holiday?'06:30':'06:20','01:00').map(second=>[second])
  ];
  return schedule.flatMap((rows,direction)=>rows.flatMap(([first,middle,last],row)=>{
    const stars=String(first).match(/\*+$/)?.[0].length || 0;
    if((stars===1&&(saturday||sunday||holiday))||(stars===2&&(sunday||holiday))) return [];
    const start=typeof first==='number'?first:clockSeconds(first,true);
    const [from,via,to]=stops[direction];
    const ports=index!==0?[from,via]:
      direction===0&&last==='-'?[from,via]:
      (direction===0&&middle?.endsWith('***'))||(direction===1&&middle==='-')?[from,to]:[from,via,to];
    const legs=[];
    let time=start;
    for(let i=1;i<ports.length;i++) {
      const origin=distances[ports[i-1]], destination=distances[ports[i]];
      const metres=destination-origin;
      const ramp=Math.min(38,Math.sqrt(metres*38/cruiseSpeed));
      const peak=cruiseSpeed*ramp/38;
      const duration=metres/peak+ramp;
      const arrival=time+duration;
      legs.push({time,arrival,origin,destination,ramp,peak});
      time=Math.max(arrival+dwell,i===1&&ports.length===3?clockSeconds(middle,true):0);
    }
    return [{key:`${direction}/${row}`,start,end:time,legs}];
  }));
}

function ferryPosition(legs,second) {
  const leg=legs.find(({arrival})=>second<=arrival) || legs.at(-1);
  const {time,arrival,origin,destination,ramp,peak}=leg;
  const elapsed=second-time;
  const remaining=arrival-second;
  if(elapsed<0) return {distance:origin,speed:0};
  if(remaining<0) return {distance:destination,speed:0};
  if(elapsed<ramp) return {distance:origin+peak*elapsed**2/(2*ramp),speed:peak*elapsed/ramp};
  if(remaining<ramp) return {distance:destination-peak*remaining**2/(2*ramp),speed:peak*remaining/ramp};
  return {distance:origin+peak*(elapsed-ramp/2),speed:peak};
}

function serviceClock(date) {
  const parts=Object.fromEntries(istanbulClock.formatToParts(date).map(({type,value})=>[type,value]));
  return {
    day:`${parts.weekday}/${parts.month}-${parts.day}`,weekend:parts.weekday,
    holiday:fixedHolidays.has(`${parts.month}-${parts.day}`),
    second:Number(parts.hour)*3600+Number(parts.minute)*60+Number(parts.second)
  };
}

export function ferryTraffic(scene,createVessel,{demo=false}={}) {
  const lines=ferryLines.map(line=>{
    const curve=ferryCurve(line);
    return {line,curve,distances:berthDistances(curve),length:curve.getLength(),fleet:[],trips:[]};
  });
  let serviceDay, lastClockSecond, clock;
  const tangent=new Vector3();
  const active=[];
  function plot(entry,slot,distance,speed,seconds) {
    const {line,curve,length,fleet}=entry;
    if(!fleet[slot]) {
      const boat=createVessel(line);
      scene.add(boat);
      fleet[slot]=boat;
    }
    const boat=fleet[slot];
    const progress=(distance%length)/length;
    curve.getPointAt(progress,boat.position);
    curve.getTangentAt(progress,tangent);
    boat.rotation.y=Math.atan2(-tangent.x,-tangent.z);
    boat.position.y=.08+.09*Math.sin(seconds*1.6+slot);
    for(const wake of boat.userData.wake) wake.visible=speed>1.25;
    return boat;
  }
  return {
    update(seconds,player,now=new Date()) {
      if(!demo&&Math.floor(now.getTime()/1000)!==lastClockSecond) {
        lastClockSecond=Math.floor(now.getTime()/1000);
        clock=serviceClock(now);
      }
      const time=clock;
      const second=time?time.second+now.getMilliseconds()/1000:0;
      if(time&&time.day!==serviceDay) {
        serviceDay=time.day;
        const yesterday=serviceClock(new Date(now.getTime()-daySeconds*1000));
        lines.forEach((entry,index)=>{
          entry.trips=[yesterday,time].flatMap((day,i)=>
            tripSchedule(index,entry.distances,day.weekend,day.holiday).map(trip=>({...trip,offset:i===0?daySeconds:0})));
        });
      }
      active.length=0;
      lines.forEach((entry,index)=>{
        for(const boat of entry.fleet) boat.visible=false;
        const positions=demo?[{distance:([.03,.24,.31][index]*entry.length+seconds*cruiseSpeed)%entry.length,speed:cruiseSpeed}]:
          entry.trips.filter(({start,end,offset})=>second+offset>=start&&second+offset<end)
            .map(({legs,offset})=>ferryPosition(legs,second+offset));
        const berths=new Set();
        positions.forEach(({distance,speed},slot)=>{
          if(speed===0&&berths.has(distance)) return;
          if(speed===0) berths.add(distance);
          const boat=plot(entry,slot,distance,speed,seconds);
          boat.visible=boat.position.distanceToSquared(player)<4200**2;
          active.push({line:entry.line,boat,speed});
        });
      });
    },
    stats() {
      return active.map(({line,boat,speed})=>({
        name:line.name,operator:line.operator,vessel:line.vessel,speed,
        position:boat.position.toArray(),visible:boat.visible
      }));
    }
  };
}
