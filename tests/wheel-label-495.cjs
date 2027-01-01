const assert=require('node:assert/strict'),fs=require('fs');
const s=fs.readFileSync('index.html','utf8');
const a=s.indexOf('        const midAngle = startA + arc / 2;',s.indexOf('function drawCosmicWheelFrame'));
const b=s.indexOf('        const fontSize =',a);
assert(a>0&&b>a,'wheel sector label transform must exist');
const transform=new Function('ctx','startA','arc','outerR','count','wheelState','renderAngle',s.slice(a,b));
function geometry(count,i,angle,spinning,renderAngle=angle){
  const rotations=[],translations=[];
  transform({rotate:x=>rotations.push(x),translate:(x,y)=>translations.push([x,y])},i*2*Math.PI/count-Math.PI/2,2*Math.PI/count,133,count,{spinning,angle},renderAngle);
  return {rotations,translations};
}
for(const count of [2,6,8,12,16,30]){
  for(let i=0;i<count;i++){
    const initial=geometry(count,i,0,false);
    for(const angle of [0,.001,Math.PI/4,Math.PI/2-.001,Math.PI/2+.001,Math.PI,1.7*Math.PI,2*Math.PI-.001,4*Math.PI,9*Math.PI]){
      assert.deepEqual(geometry(count,i,angle,true),initial,'label flipped while spinning: '+count+'/'+i+' at '+angle);
      assert.deepEqual(geometry(count,i,angle,false,angle+.095),initial,'label flipped after stopping or during idle sway');
    }
  }
}
console.log('PASS 495 all labels keep a fixed sector-local position and rotation during spins and idle animation');
