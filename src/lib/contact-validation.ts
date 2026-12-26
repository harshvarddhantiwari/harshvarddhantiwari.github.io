import { projectTypes, budgetRanges } from '../data/contact.ts';
export type ContactField = 'fullName' | 'email' | 'projectType' | 'budget' | 'description';
export function validateContactField(field: ContactField, input: string): string {
  const value=input.trim();
  if (field==='fullName') return /[\r\n\x00-\x1f\x7f]/.test(input) || value.length>100 ? 'Use a name of 100 characters or fewer, without control characters.' : value.length<2 ? 'Please enter your full name (at least 2 characters).' : '';
  if (field==='email') return /[\r\n\x00-\x1f\x7f]/.test(input) || value.length>254 || !/^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(value) ? 'Enter a valid email address, such as you@example.com.' : '';
  if (field==='projectType') return (projectTypes as readonly string[]).includes(value) ? '' : 'Please choose a project type.';
  if (field==='budget') return !value || (budgetRanges as readonly string[]).includes(value) ? '' : 'Please choose one of the listed budget ranges.';
  return /[\x00]/.test(input) ? 'Please remove unsupported characters.' : value.length<20 ? 'Please add at least 20 characters about your project.' : value.length>4000 ? 'Keep your description within 4,000 characters.' : '';
}
