import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('manifest.json','utf8'));
const code=fs.readFileSync(manifest.javascript,'utf8');
const loader=fs.readFileSync('src/dashboard_loader.js','utf8');
new vm.Script(loader);
const ctx={window:{}};
vm.runInNewContext(code,ctx);
assert.equal(ctx.window.LMPS_Releases[manifest.version].version,manifest.version);
assert.equal(typeof ctx.window.LMPS_Releases[manifest.version].init,'function');
assert.equal((code.match(/data-open=\\\"lmpst-tool-/g)||[]).length,41);
for(const file of fs.readdirSync('dashboards')){
 const d=JSON.parse(fs.readFileSync('dashboards/'+file,'utf8'));
 assert.equal(d.type,'dashboard');
 assert.ok(d.widgets[0].config.content.includes(loader));
}
assert.ok(fs.statSync(manifest.stylesheet).size>0);
console.log('Syntax, release registration, command index and dashboard JSON verified.');
