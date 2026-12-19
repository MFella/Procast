import { SafeHtml } from '@angular/platform-browser';

export type ActionButtonConfig = {
  sanitizedIconPath: SafeHtml | undefined;
  label: string;
  clickCallback: () => void;
  resolveLinkDisabled: () => boolean;
};
