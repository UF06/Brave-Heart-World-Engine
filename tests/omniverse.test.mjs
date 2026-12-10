import test from 'node:test';import assert from 'node:assert/strict';import {makeIndex,searchIndex,labelPosition,drawSpatialLabel,destinations} from '../public/omniverse-core.js';
const c=[{code:'RWA',name:'Rwanda',iso2:'RW',lat:-2,lon:30,continent:'Africa'}],p=[{id:'Africa/Kigali',name:'Kigali',lat:-1.95,lon:30.06,country:'RW'},{id:'America/Sao_Paulo',name:'São Paulo',lat:-23.5,lon:-46.6,country:'BR'}],events=[{id:'gem26',name:'Geminids',peakNight:'2026-12-13'}];const idx=makeIndex(c,p,events);
test('universal search routes places to real coordinates and known country',()=>{const r=searchIndex(idx,'Kigali')[0];assert.equal(r.action,'place');assert.equal(r.countryCode,'RWA');assert.equal(r.lat,-1.95);});
test('accent tolerant place search',()=>assert.equal(searchIndex(idx,'sao paulo')[0].name,'São Paulo'));
test('planet, moon, star, and galaxy routes select correct scales',()=>{for(const [q,scale] of [['Mars',1],['Moon',1],['Sirius',2],['Andromeda',4],['Milky Way',3],['Observable universe',5]])assert.equal(searchIndex(idx,q)[0].scale,scale);});
test('astronomical prediction routes retain event id',()=>assert.equal(searchIndex(idx,'Geminids')[0].object,'gem26'));
test('all 16 worlds indexed and no invented place for unknown query',()=>{assert.equal(destinations.length,16);assert.equal(searchIndex(idx,'does not exist').length,0);assert.equal(idx.filter(r=>r.action==='world').length,16);});
test('labels fit all viewport edges',()=>{for(const [x,y] of [[0,0],[400,0],[400,300],[0,300],[200,150]]){const p=labelPosition(x,y,400,300);assert.ok(p.x>=12&&p.y>=12&&p.x+p.width<=388&&p.y+p.height<=288);}});
test('offscreen label does not invoke canvas',()=>assert.doesNotThrow(()=>drawSpatialLabel({}, {x:-1,y:1,w:500,h:500})));
