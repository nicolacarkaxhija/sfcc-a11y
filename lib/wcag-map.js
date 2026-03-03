'use strict';

/**
 * Maps each sfcc-a11y rule name to its primary WCAG success criterion.
 * Used by formatters to annotate violations with WCAG references.
 *
 * @type {Record<string, string>}
 */
module.exports = {
  'sfcc-a11y/img-alt': 'WCAG 1.1.1',
  'sfcc-a11y/label': 'WCAG 1.3.1',
  'sfcc-a11y/html-has-lang': 'WCAG 3.1.1',
  'sfcc-a11y/link-name': 'WCAG 2.4.4',
  'sfcc-a11y/button-name': 'WCAG 4.1.2',
  'sfcc-a11y/heading-has-content': 'WCAG 2.4.6',
  'sfcc-a11y/anchor-is-valid': 'WCAG 2.4.4',
  'sfcc-a11y/no-distracting-elements': 'WCAG 2.2.2',
  'sfcc-a11y/tabindex-no-positive': 'WCAG 2.4.3',
  'sfcc-a11y/aria-role': 'WCAG 4.1.2',
  'sfcc-a11y/aria-props': 'WCAG 4.1.2',
  'sfcc-a11y/aria-required-attr': 'WCAG 4.1.2',
  'sfcc-a11y/aria-proptypes': 'WCAG 4.1.2',
  'sfcc-a11y/no-redundant-role': 'WCAG 4.1.2',
  'sfcc-a11y/interactive-supports-focus': 'WCAG 2.1.1',
  'sfcc-a11y/media-has-caption': 'WCAG 1.2.2',
  'sfcc-a11y/no-access-key': 'WCAG 2.1.4',
  'sfcc-a11y/no-autofocus': 'WCAG 2.4.3',
  'sfcc-a11y/scope-attr-valid': 'WCAG 1.3.1',
};
