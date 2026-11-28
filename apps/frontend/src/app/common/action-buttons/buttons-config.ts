import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { IconName } from '../../_typings/icons/icon.typings';

export type UtilIconsResolver = (iconName: IconName) => SafeHtml | undefined;

export const getUtilIconsResolver = (
  domSanitizer: DomSanitizer
): UtilIconsResolver => {
  const utilIconsToPathMap = new Map([
    [
      'play',
      `<path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M15.91 11.672a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112Z"
      />`,
    ],
    [
      'export',
      `
        <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25v9a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H15M9 12l3 3m0 0 3-3m-3 3V2.25"
      />
        `,
    ],
    [
      'import',
      `
              <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25v9a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H15m0-3-3-3m0 0-3 3m3-3V15"
      />
          `,
    ],
    [
      'redo',
      `<path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
      />`,
    ],
    [
      'undo',
      `
          <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3"
      />
          `,
    ],
    [
      'blitz',
      `
          <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
      />
          `,
    ],
    [
      'cancel',
      `
          <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M6 18 18 6M6 6l12 12"
        />
          `,
    ],
  ]);

  return (iconName: IconName) => {
    const pathFromMap = utilIconsToPathMap.get(iconName);
    if (!pathFromMap) {
      return;
    }

    return domSanitizer.bypassSecurityTrustHtml(pathFromMap);
  };
};
