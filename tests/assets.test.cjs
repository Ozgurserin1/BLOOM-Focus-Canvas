const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {createAssetServer,listenLocal}=require('../local-asset-server.cjs');
test('BLOOM loopback static server serves JS, blocks traversal, supports audio byte ranges',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bloom-test-'));
  fs.writeFileSync(path.join(dir,'index.html'),'<html>BLOOM</html>');
  fs.writeFileSync(path.join(dir,'app.js'),'console.log("BLOOM")');
  fs.writeFileSync(path.join(dir,'tone.mp3'),'1234567890');
  const server=createAssetServer(dir);
  try {
    const url=await listenLocal(server);
    assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
    const root=await fetch(url);
    assert.equal(root.status,200);
    assert.match(await root.text(),/BLOOM/);
    const js=await fetch(url+'app.js');
    assert.equal(js.status,200);
    assert.match(js.headers.get('content-type'),/text\/javascript/);
    const range=await fetch(url+'tone.mp3',{headers:{Range:'bytes=2-5'}});
    assert.equal(range.status,206);
    assert.equal(await range.text(),'3456');
    const invalid=await fetch(url+'%2e%2e%2fsecret');
    assert.notEqual(invalid.status,200);
    const absent=await fetch(url+'missing.js');
    assert.equal(absent.status,404);
  } finally {
    await new Promise(resolve=>server.close(resolve));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
