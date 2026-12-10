import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {existsSync} from 'node:fs';
import {createServer as httpServer} from 'node:http';
import {createServer as viteServer} from 'vite';
import {chromium} from 'playwright-core';
import openDb from '../../backend/config/db.js';
import backend from '../../backend/app.js';

const password=randomBytes(20).toString('hex'),adminEmail='admin@example.test',employeeEmail='employee@example.test';
const db=openDb(':memory:');let api,vite,browser;
try{
  await backend.bootstrap(db,adminEmail,password);
  api=httpServer(backend.createApp({db,secret:randomBytes(40).toString('hex')}));
  await new Promise((resolve,reject)=>{api.once('error',reject);api.listen(0,'127.0.0.1',resolve);});
  vite=await viteServer({server:{host:'127.0.0.1',port:0,strictPort:false,proxy:{'/api':{target:'http://127.0.0.1:'+api.address().port}}}});
  await vite.listen();
  const chrome=process.env.CHROME_PATH||[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
    .filter(Boolean).map(p=>p+'\\Google\\Chrome\\Application\\chrome.exe').find(existsSync);
  browser=await chromium.launch(chrome?{executablePath:chrome}:{channel:'chrome'});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto('http://127.0.0.1:'+vite.httpServer.address().port);
  const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true});
  const field=(name,scope=page)=>scope.getByLabel(name,{exact:true});
  const msg=async text=>page.getByRole('status').filter({hasText:text}).waitFor();
  const login=async(email,welcome)=>{
    await field('Email').fill(email);await field('Password').fill(password);await button('Sign in').click();
    await page.getByRole('heading',{name:welcome}).waitFor();
  };
  await button('Register').click();
  await field('Name').fill('Browser Employee');await field('Email').fill(employeeEmail);
  await field('Department').fill('IT');await field('Password').fill(password);
  await page.locator('form').getByRole('button',{name:'Register',exact:true}).click();
  await msg('Registration successful');
  await login(employeeEmail,'Welcome, Browser Employee');
  await field('Date').fill('2026-12-09');await button('Record attendance').click();await msg('Attendance recorded.');
  assert.match(await page.locator('tbody tr').first().innerText(),/Present/);
  await button('Sign out').click();
  await page.setViewportSize({width:1366,height:900});
  await login(adminEmail,'Welcome, Administrator');
  const team=page.locator('section').filter({has:page.getByRole('heading',{name:'Employees',exact:true})});
  const records=page.locator('section').filter({has:page.getByRole('heading',{name:'Manage attendance',exact:true})});
  await button('Edit',team).click();await button('Save employee',team).waitFor();
  await field('Department',team).fill('Engineering');await button('Save employee',team).click();await msg('Employee updated.');
  await button('Edit',records).click();await button('Save attendance',records).waitFor();
  await field('Status',records).selectOption('Leave');await button('Save attendance',records).click();await msg('Attendance updated.');
  page.once('dialog',d=>d.accept());await button('Delete',records).click();await msg('Attendance deleted.');
  page.once('dialog',d=>d.accept());await button('Delete',team).click();await msg('Employee deleted.');
  console.log('Chrome passed: registration, employee attendance, and admin employee/attendance updates and deletion.');
}finally{await browser?.close();await vite?.close();if(api?.listening)await new Promise(resolve=>api.close(resolve));db.close();}

