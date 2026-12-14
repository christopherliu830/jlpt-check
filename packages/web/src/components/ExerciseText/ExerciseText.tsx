import React from 'react';
import parse, { Element } from 'html-react-parser';
import DOMPurify, { type Config } from 'dompurify';
import { BlankSpace } from 'components/BlankSpace/BlankSpace';

const defaultOptions: Config = {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'u', 'ruby', 'rbc', 'rb', 'rtc', 'rt'],
  ADD_TAGS: ['blank-space'],
  ALLOWED_ATTR: ['href'],
  RETURN_TRUSTED_TYPE: false,
};

const sanitize = (dirty: string, options?: Config): string => {
  return DOMPurify.sanitize(dirty, { ...defaultOptions, ...options, RETURN_TRUSTED_TYPE: false });
};

export function ExerciseText({ children, fillBlanks }: { children: string; fillBlanks?: boolean }) {
  children = sanitize(children, { ...defaultOptions });

  let i = 0;
  const html = parse(children, {
    replace: (domNode) => {
      if (domNode instanceof Element && domNode.tagName === 'blank-space') {
        return <BlankSpace index={i++} fill={fillBlanks} />;
      }
    },
  });

  return <>{html}</>;
}
