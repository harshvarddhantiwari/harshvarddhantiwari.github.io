import test from 'node:test';
import {setConfirmation} from '../src/lib/contact-confirmation.ts';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { contactConfig, createDelivery, feedback } from '../src/lib/contact-delivery.ts';

const id = 'mzegyjlj';
const config = contactConfig(id, 'true');
function fields() {
  const data = new FormData();
  for (const [k,v] of Object.entries({
    fullName:'Example Visitor', email:'visitor@example.com', projectType:'Other',
    description:'An example project for unit tests.', budget:'Under $500', _gotcha:'',
  })) data.set(k,v);
  return data;
}
test('missing configuration, unsafe identifiers and disabled build fail closed',async()=>{
  for (const args of [[id], [id,'false'], [id,'1'], ['', 'true'], [undefined,'true'], ['../other','true'], ['invalid!','true']]) {
    const cfg=contactConfig(...args);
    assert.equal(cfg,null);
    assert.equal(await createDelivery(cfg,assert.fail)(fields(),assert.fail),'unavailable');
  }
});
test('invalid data and filled honeypot never leave the client',async()=>{
  let calls=0;
  const send=createDelivery(config,async()=>{calls++;return Response.json({ok:true});});
  const data=fields();
  data.set('_gotcha','bot');
  assert.equal(await send(data,assert.fail),'service');
  data.set('_gotcha','');
  data.set('email','invalid');
  assert.equal(await send(data,assert.fail),'invalid');
  assert.equal(calls,0);
});
test('only accepted JSON resets form, maps Reply-To, project and USD budget',async()=>{
  const data=fields();
  let payload, resets=0;
  const send=createDelivery(config,async(url,init)=>{
    payload={url,...init};
    return Response.json({ok:true});
  });
  assert.equal(await send(data,()=>resets++),'accepted');
  assert.equal(resets,1);
  assert.equal(payload.url,'https://formspree.io/f/'+id);
  assert.equal(payload.referrerPolicy,'strict-origin-when-cross-origin');
  assert.equal(payload.method,'POST');
  assert.equal(payload.credentials,'omit');
  assert.equal(payload.headers.Accept,'application/json');
  assert.deepEqual(Object.fromEntries(payload.body),{
    name:data.get('fullName'), email:data.get('email'), projectType:'Other',
    budget:'Under $500', currency:'USD', message:data.get('description'),
    _gotcha:'',
  });
});
test('failed requests preserve drafts and never relay provider markup',async()=>{
  const data=fields(), before=[...data];
  const cases=[
    [429,{},'limited'],[402,{error:'Monthly quota'},'limited'],
    [400,{errors:[{message:'Bad submission'}]},'service'],
    [403,{},'service'],[500,{ok:true},'service'],[200,{},'service'],
    [200,{ok:false,next:'/'},'service'],[422,{error:'<script>untrusted</script>'},'service'],
  ];
  for(const [status,json,expected] of cases){
    const result=await createDelivery(config,async()=>Response.json(json,{status}))(data,assert.fail);
    assert.equal(result,expected);
    assert.doesNotMatch(feedback[result],/script|untrusted/);
    assert.deepEqual([...data],before);
  }
  const source=await readFile('src/components/ContactDialog.astro','utf8');
  assert.doesNotMatch(source,/innerHTML|localStorage|console\./);
  assert.match(source,/errorBox\.textContent = message/);
});
test('network failures and abort timeout do not clear values',async()=>{
  const failed=createDelivery(config,async()=>{throw new TypeError('offline')});
  assert.equal(await failed(fields(),assert.fail),'network');
  const slow=createDelivery(config,(_,init)=>new Promise((_,reject)=>{
    init.signal.addEventListener('abort',()=>reject(init.signal.reason));
  }),5);
  assert.equal(await slow(fields(),assert.fail),'timeout');
});
test('one request in flight and a fresh retry after failure',async()=>{
  let calls=0;
  const send=createDelivery(config,async()=>++calls===1 ? Response.json({}, {status:503}) : Response.json({next:'/thanks'}));
  const first=send(fields(),assert.fail);
  assert.equal(await send(fields(),assert.fail),'busy');
  assert.equal(await first,'service');
  assert.equal(calls,1);
  assert.equal(await send(fields(),()=>{}),'accepted');
});

test('explicit activation requires only the public ID and flag',()=>{
  assert.deepEqual(config,{id});
});

test('malformed JSON and inconsistent errors never trigger reset',async()=>{
  for(const reply of [new Response('<html>error</html>'),Response.json(null),
    Response.json({next:' '}),Response.json({ok:true,errors:{message:'bad'}})]) {
    const send=createDelivery(config,async()=>reply);
    assert.equal(await send(fields(),assert.fail),'service');
  }
});

test('confirmation replaces the entire entry view only after acceptance', async () => {
  const source = await readFile('src/components/ContactDialog.astro', 'utf8');
  const [entry, confirmation] = source.split('id="contact-success" hidden>');
  assert.match(entry, /id="contact-entry"[\s\S]*id="contact-intro"[\s\S]*Formspree processes[\s\S]*<\/form>/);
  const content = confirmation.split('</dialog>')[0];
  assert.doesNotMatch(content, /<form|Formspree|contact-intro|field-error/);
  assert.match(content, /Thank you for reaching out\./);
  assert.ok(content.includes("Your enquiry has been submitted successfully. I'll be in touch soon."));
  assert.equal(source.match(/showConfirmation\(true\)/g)?.length, 1);
  assert.match(source, /if \(result === 'accepted'\) \{\s*if \(dialog.open\) showConfirmation\(true\)/);
});

test('success has accessible focus, motion preferences and a non-submitting close action', async () => {
  const source = await readFile('src/components/ContactDialog.astro', 'utf8');
  assert.match(source, /id="success-title" tabindex="-1" aria-describedby="success-description"/);
  assert.match(source, /setConfirmation\(dialog, visible\)/);
  assert.match(source, /type="button"[^>]*id="contact-done">Done/);
  assert.match(source, /'#contact-done'.*dialog.close\(\)/);
  assert.match(source, /dialog.addEventListener\('close'[\s\S]*showConfirmation\(false\)[\s\S]*trigger\?\.focus/);
  assert.match(source, /prefers-reduced-motion:no-preference[^}]*confirmation-in/);
});

test('failed request keeps entry, acceptance focuses confirmation and dismissal restores form semantics', async () => {
  const labels = {};
  let focused = 0, resets = 0;
  const entry = {hidden:false};
  const success = {
    hidden:true, scrollTop:90,
    querySelector(selector) {
      assert.equal(selector, '#success-title');
      return {focus() { focused++; }};
    },
  };
  const dialog = {
    querySelector: selector => ({'#contact-entry':entry, '#contact-success':success})[selector],
    setAttribute: (key,value) => { labels[key]=value; },
  };
  const submit = async ok => {
    const send = createDelivery(config, async () => Response.json({ok}));
    const result = await send(fields(), () => resets++);
    if (result === 'accepted') setConfirmation(dialog, true);
  };
  await submit(false);
  assert.deepEqual([entry.hidden, success.hidden, focused, resets], [false,true,0,0]);
  await submit(true);
  assert.deepEqual([entry.hidden, success.hidden, focused, resets, success.scrollTop], [true,false,1,1,0]);
  assert.deepEqual(labels, {'aria-labelledby':'success-title','aria-describedby':'success-description'});
  setConfirmation(dialog, false);
  assert.deepEqual([entry.hidden, success.hidden, focused], [false,true,1]);
  assert.deepEqual(labels, {'aria-labelledby':'contact-title','aria-describedby':'contact-intro'});
});
