/** A browser compose page avoids relying on a configured desktop mailto handler. */
export function emailLinkProps(email: string, browser: boolean) {
  const gmail = new URL('https://mail.google.com/mail/');
  gmail.searchParams.set('view', 'cm');
  gmail.searchParams.set('to', email);
  return {
    href: browser ? gmail.href : `mailto:${email}`,
    target: browser ? '_blank' : undefined,
    rel: browser ? 'noopener noreferrer' : undefined,
  };
}
