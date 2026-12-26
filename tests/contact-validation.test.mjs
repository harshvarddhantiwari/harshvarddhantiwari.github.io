import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactField as validate } from '../src/lib/contact-validation.ts';
import { projectTypes, budgetRanges, budgetCurrency } from '../src/data/contact.ts';

test('valid professional enquiry fields and every approved choice',()=>{
  assert.equal(validate('fullName','  Alex Example  '),'');
  assert.equal(validate('email','alex+project@example.com'),'');
  assert.equal(validate('description','A website with a responsive interface and CRM integration.'),'');
  for(const choice of projectTypes)assert.equal(validate('projectType',choice),'');
  for(const choice of budgetRanges)assert.equal(validate('budget',choice),'');
});
test('budget is optional and rejects unapproved values',()=>{
  assert.equal(validate('budget',''),'');assert.equal(validate('budget','   '),'');
  assert.notEqual(validate('budget','$5,000+'),'');assert.notEqual(validate('projectType','Unknown'),'');
});
test('name rejects undersized, oversized and control-character input',()=>{
  for(const name of ['','A','x'.repeat(101),'Alex\r\nBcc: other@example.com','Alex\0'])assert.notEqual(validate('fullName',name),'');
  assert.equal(validate('fullName','x'.repeat(100)),'');
});
test('email rejects malformed addresses, header injection and excessive length',()=>{
  for(const email of ['','alex','alex@host','a b@example.com','a@@example.com','a@b..com','a@-example.com','a@example-.com','alex@example.com\r\nBcc: x@y.com','a'.repeat(255)+'@example.com'])assert.notEqual(validate('email',email),'');
});
test('description enforces boundaries without accepting NUL',()=>{
  for(const description of ['','x'.repeat(19),'x'.repeat(4001),'Context for this website\0'])assert.notEqual(validate('description',description),'');
  assert.equal(validate('description','x'.repeat(20)),'');assert.equal(validate('description','x'.repeat(4000)),'');
});

test('budget currency and options are exactly the approved USD set',()=>{
  assert.equal(budgetCurrency,'USD');
  assert.deepEqual(budgetRanges,['Not sure yet','Under $500','$500–$1,000','$1,000–$2,500','$2,500–$5,000','$5,000–$10,000','Above $10,000','Prefer to discuss']);
  assert.notEqual(validate('budget','Under ₹25,000'),'');
});
