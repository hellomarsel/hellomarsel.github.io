export const CONTACT_LIMITS = {
  name: 100, email: 200, message: 2000, projectType: 100, budget: 100, _gotcha: 200,
} as const;

// Only named text fields are sent; reject excessive input instead of truncating it.
export function prepareContactSubmission(form: FormData) {
  const data = new FormData();
  const errors: Record<string, 'required' | 'tooLong' | 'invalid'> = {};
  for (const [name, limit] of Object.entries(CONTACT_LIMITS)) {
    const raw = form.get(name) ?? '';
    if (typeof raw !== 'string') { errors[name] = 'invalid'; continue; }
    const value = raw.trim();
    data.set(name, value);
    if (value.length > limit) errors[name] = 'tooLong';
    else if (['name', 'email', 'message'].includes(name) && !value) errors[name] = 'required';
  }
  return { data, errors };
}
