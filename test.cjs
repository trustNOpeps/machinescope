const {test}=require('node:test'),a=require('node:assert/strict'),C=require('./dist/core.js');
const near=(x,y,t=1e-8)=>a.ok(Math.abs(x-y)<t,x+' != '+y);
const wave=(n,fs,f,A,dc=0)=>Array.from({length:n},(_,i)=>dc+A*Math.sin(2*Math.PI*f*i/fs));
test('quoted CSV BOM CRLF',()=>a.deepEqual(C.parseCSV('\ufefftime,"sensor, a"\r\n0,"2.5"').rows,[['0','2.5']]));
for(const s of ['a,b\n1,2,3','a,a\n1,2','a\n"1','a\n1"2','a\n"1"x'])test('invalid CSV '+JSON.stringify(s),()=>a.throws(()=>C.parseCSV(s)));
test('numeric rejects blank hex infinity',()=>{for(const x of ['', ' ', '0x10','Infinity','1e200'])a.equal(C.numeric(x),false);a.equal(C.numeric('-2.3e2'),true);});
test('missing excluded',()=>{const r=C.analyze(['',1,2,3,4,5,'NaN']);a.equal(r.missing,2);near(r.mean,3);});
test('known outlier',()=>a.deepEqual(C.analyze([1,2,3,4,5,6,100]).flags.map(p=>p.i),[6]));
test('zero MAD',()=>a.equal(C.analyze([2,2,2,2,2,20]).flags[0].score,Infinity));
test('baseline too short',()=>a.throws(()=>C.analyze([1,2,3,4,5,6],3.5,3)));
test('RMS DC and AC',()=>{let r=C.metrics([3,3,3,3]);near(r.rms,3);near(r.acRms,0);a.equal(r.acCrest,null);});
test('AC sinusoid with offset',()=>{let r=C.metrics(wave(256,256,32,2,3));near(r.mean,3);near(r.acRms,Math.sqrt(2));near(r.rms,Math.sqrt(11));near(r.acCrest,Math.sqrt(2));near(r.peakToPeak,4);});
test('FFT rectangular amplitude',()=>{let r=C.fft(wave(256,256,32,2),256,'rect');near(r.dominant.frequency,32);near(r.dominant.amplitude,2);});
test('FFT Hann gain',()=>{let r=C.fft(wave(256,256,32,2),256,'hann');near(r.coherentGain,.5);near(r.dominant.amplitude,2);});
test('FFT mixed tones',()=>{let x=wave(256,256,32,2).map((v,i)=>v+.5*Math.sin(2*Math.PI*64*i/256));let r=C.fft(x,256,'rect');near(r.bins[32].amplitude,2);near(r.bins[64].amplitude,.5);});
test('DC no doubling',()=>{let r=C.fft(Array(16).fill(3),16,'rect',false);near(r.bins[0].amplitude,3);a.equal(r.dominant,null);});
test('Nyquist no doubling',()=>{let r=C.fft(Array.from({length:32},(_,i)=>3*(-1)**i),32,'rect');near(r.bins[16].amplitude,3);});
test('odd length padding vs direct DFT',()=>{let v=wave(15,100,13,2),r=C.fft(v,100,'rect',false);a.equal(r.N,16);near(r.grid,6.25);near(r.resolution,100/15);for(let k=0;k<r.bins.length;k++){let re=0,im=0;v.forEach((x,i)=>{re+=x*Math.cos(2*Math.PI*k*i/16);im-=x*Math.sin(2*Math.PI*k*i/16)});near(r.bins[k].amplitude,Math.hypot(re,im)/15*(k===0||k===8?1:2));}});
test('FFT zero input',()=>a.equal(C.fft(Array(16).fill(0),16).dominant,null));
test('FFT missing samples rejected',()=>a.throws(()=>C.fft([1,2,3,'',5,6,7,8],8)));
test('sampling rate and index',()=>{a.equal(C.sampling([], 'rate',256,0,1).fs,256);a.equal(C.sampling([], 'index',0,0,1).fs,null);});
test('timestamp ms conversion',()=>near(C.sampling([['0'],['4'],['8']],'time',0,0,.001).fs,250));
for(const rows of [[['0'],['1'],['3']],[['0'],['0'],['1']],[['0'],[''],['2']]])test('timestamp rejection '+JSON.stringify(rows),()=>a.throws(()=>C.sampling(rows,'time',0,0,1)));
test('trend partial and missing',()=>{let r=C.trend([1,1,1,1,1,2,2,''],5);a.equal(r.length,2);near(r[1].rms,2);a.equal(r[1].missing,1);});
test('demo dominant 32Hz',()=>{let d=C.demo();let r=C.fft(d.rows.map(x=>x[1]),256);near(r.dominant.frequency,32);});
test('raw CSV restore round-trip',()=>a.deepEqual(C.parseCSV(C.rawCSV(C.demo())),C.demo()));
test('safe exported spreadsheet text',()=>a.match(C.csv([['=1+1',-2]]),/"'=1\+1","-2"/));

test('NIST NumAcc1, sample SD 1 converted to population AC RMS',()=>{
 // https://www.itl.nist.gov/div898/strd/univ/data/NumAcc1.dat
 const r=C.metrics([10000001,10000003,10000002]);
 a.equal(r.mean,10000002);
 near(r.acRms,Math.sqrt(2/3),1e-12);
});
test('constant decimal signal has no AC crest or dominant frequency',()=>{
 const v=Array(50000).fill(0.1), r=C.metrics(v);
 a.equal(r.mean,0.1);a.equal(r.rms,0.1);a.equal(r.acRms,0);a.equal(r.acCrest,null);
 for(const w of ['rect','hann'])for(const detrend of [true,false]){
   const fft=C.fft(v,100,w,detrend);
   a.equal(fft.dominant,null);near(fft.bins[0].amplitude,detrend?0:0.1,1e-12);
 }
});
test('small AC signal on large DC offset retains amplitude and dominant frequency',()=>{
 const hi=1e15, v=Array.from({length:64},(_,i)=>hi+(i%2?0.125:0));
 const r=C.metrics(v);a.equal(r.acRms,0.0625);a.equal(r.acCrest,1);
 for(const w of ['hann','rect']){
   const f=C.fft(v,64,w);a.equal(f.dominant.frequency,32);near(f.dominant.amplitude,0.0625,1e-12);
 }
});
test('cancellation and tiny values',()=>{
 a.equal(C.metrics([1e50,1,-1e50]).mean,1/3);
 a.equal(C.metrics([1e-200,-1e-200]).rms,1e-200);
 a.equal(C.numeric('1e-400'),false);a.equal(C.numeric('0e-400'),true);
 a.throws(()=>C.metrics([NaN]));
});
test('preserve explicit gaps so FFT cannot silently compress time',()=>{
 const d=C.parseCSV('x,y\n0,5\n1,5\n,\n3,4\n4,6\n5,0\n6,4\n7,1\n8,2\n');
 const v=d.rows.map(r=>r[1]);a.equal(C.analyze(v).missing,1);a.throws(()=>C.fft(v,10));
 a.equal(C.parseCSV('x\n1\n""\n2\n').rows.length,3);
});
test('CSV bounded by UTF-8 bytes and column count, NUL rejected',()=>{
 a.throws(()=>C.parseCSV('x\n'+'€'.repeat(1800000)));
 a.throws(()=>C.parseCSV('x\n'+','.repeat(32)));
 a.throws(()=>C.parseCSV('x\n2\x00'));
});
test('backup schema and normalized headers',()=>{
 const d={headers:[' t ','x'],rows:[['1','2']]};a.deepEqual(C.validateData(d).headers,['t','x']);
 a.throws(()=>C.validateData({...d,headers:['x',' x']}));
 a.throws(()=>C.validateData({...d,rows:[['1',null]]}));
 a.throws(()=>C.validateData({...d,rows:[['1']]}));
 a.throws(()=>C.validateData({...d,rows:Array(50001).fill(['0','0'])}));
});
test('reject sparse FFT and out-of-range sampling rates',()=>{
 const v=Array(8).fill(1);
 for(const f of [1e-7,1e8])a.throws(()=>C.fft(v,f));
 delete v[3];a.throws(()=>C.fft(v,8));
});
test('timestamps accept 1% and reject larger deviation',()=>{
 near(C.sampling([[0],[99],[200]],'time',0,0,0.001).fs,10);
 a.throws(()=>C.sampling([[0],[98.99],[200]],'time',0,0,0.001));
});
test('first quarter baseline preserves missing record indices',()=>{
 const s=['',1,2,3,4,5,...Array(18).fill(20)];
 const r=C.analyze(s,3.5,6);a.equal(r.referenceCount,5);a.equal(r.flags.length,18);a.equal(r.flags[0].i,6);
 a.throws(()=>C.analyze(s,3.5,25));a.throws(()=>C.analyze(s,3.5,0.5));
});
test('Hann zero-padded amplitudes match independent direct transform',()=>{
 const v=wave(35,80,12,4,0.8);
 const f=C.fft(v,80,'hann',false);
 for(let k=0;k<=32;k++){
   let re=0,im=0;
   v.forEach((x,i)=>{
     const y=x*Math.sin(Math.PI*i/35)**2, a=-2*Math.PI*k*i/64;
     re+=y*Math.cos(a);im+=y*Math.sin(a);
   });
   near(f.bins[k].amplitude,Math.hypot(re,im)/17.5*(k===0||k===32?1:2),1e-12);
 }
});
