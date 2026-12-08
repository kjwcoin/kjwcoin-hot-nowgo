import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(path,imports={}) {
 const source = fs.readFileSync(new URL(path,import.meta.url),'utf8');
 const code = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
 const exports={};
 vm.runInNewContext(code,{exports,require(name){assert.ok(name in imports,name);return imports[name]}});
 return exports;
}
const product = load('../lib/map-subscription.ts');
test('one 11,000 won checkout preserves a valid store and rejects redirect injection',async()=>{
 const store='dbd8d17e-f08e-4349-b526-cd53ff3051ef';
 assert.equal(product.MAP_SUBSCRIPTION_AMOUNT_WON,11000);
 const base='https://www.nowgo.space/owner/subscribe';
 for(const invalid of [null,['x'],'https://other.example','?store='+store]) assert.equal(product.unifiedSubscriptionUrl(invalid),base);
 let destination;
 const page=load('../app/owner/subscribe/page.tsx',{'next/navigation':{redirect(value){destination=value}},'@/lib/map-subscription':product});
 await page.default({searchParams:Promise.resolve({store})});
 assert.equal(destination,base+'?store='+store);
});
test('the legacy map API cannot start, refresh, or cancel a separate payment',()=>{
 const route=load('../app/api/owner/subscription/route.ts',{'@/lib/map-subscription':product,'@/lib/server':{reply(_request,body,status){return {body,status}}}});
 for(const handler of [route.GET,route.POST]){
  const result=handler({});
  assert.equal(result.status,410);
  assert.equal(result.body.managementUrl,product.unifiedSubscriptionUrl());
 }
});
