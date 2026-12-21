import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {isSpaceStyledHotMapHost,mapMenuAllowedInRollout,spaceMapTasteLinks} from '../lib/space-map-filter-rollout.ts';

test('only the canonical HOT map and the HOT local test host enable the UI',()=>{
 for(const host of ['hot.nowgo.space','HOT.NOWGO.SPACE','hot.localhost:3900'])assert.equal(isSpaceStyledHotMapHost('hot',host),true);
 for(const [variant,host] of [
  ['rich','rich.nowgo.space'],['sweet','sweet.nowgo.space'],['hot','rich.nowgo.space'],['hot','sweet.nowgo.space'],
  ['hot','rich-nowgo.vercel.app'],['hot','sweet-nowgo.vercel.app'],['hot','localhost'],['hot',null],
  ['hot','hot.nowgo.space.example.com'],['hot','https://hot.nowgo.space'],['rich','hot.nowgo.space']
 ])assert.equal(isSpaceStyledHotMapHost(variant,host),false);
});

test('taste choices link to the three existing production maps, not synthesized results',()=>{
 assert.deepEqual(spaceMapTasteLinks.map(x=>x.name),['HOT','RICH','SWEET']);
 assert.deepEqual(spaceMapTasteLinks.map(x=>x.href),['https://hot.nowgo.space/','https://rich.nowgo.space/','https://sweet.nowgo.space/']);
});

test('only the new HOT view excludes existing fake entries without altering legacy behavior',()=>{
 assert.equal(mapMenuAllowedInRollout({isDemo:false},true),true);
 assert.equal(mapMenuAllowedInRollout({isDemo:true},true),false);
 assert.equal(mapMenuAllowedInRollout({},true),false);
 assert.equal(mapMenuAllowedInRollout({isDemo:true},false),true);
});

test('root and rendered toolbar retain explicit HOT, public-view and preview guards',()=>{
 const page=readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
 const map=readFileSync(new URL('../components/map-explorer.tsx',import.meta.url),'utf8');
 assert.ok(page.includes('spaceFilterUi={isSpaceStyledHotMapHost(variant,host)}'));
 assert.ok(map.includes("spaceFilterUi&&variant==='hot'&&!previewStore&&!initialSourceStore"));
 assert.equal((map.match(/mapMenuAllowedInRollout\(.*?showSpaceFilters\)/g)||[]).length,4);
});

test('HOT example copy is guarded, distinguishes fulfillment, and has no ordering action',()=>{
 const map=readFileSync(new URL('../components/map-explorer.tsx',import.meta.url),'utf8');
 const pickup=map.match(/\{showSpaceFilters&&<details className=\{spaceFilters\.pickupExamples\}>([\s\S]*?)<\/details>\}/)?.[1];
 assert.ok(pickup);
 for(const copy of ['매장 픽업 전용 · 배달 불가','실제 판매 상품이 아닙니다','매운 닭갈비 + 주먹밥 + 계란찜','떡볶이 + 순대 + 튀김'])assert.ok(pickup.includes(copy));
 assert.doesNotMatch(pickup,/<a(?:\s|>)|<button|price|checkout|order|결제|주문/);
});
