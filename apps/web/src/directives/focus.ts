import type { App, Directive, Plugin } from "vue";

declare module "vue" {
  export interface GlobalDirectives {
    vFocus: Directive<HTMLElement>;
  }
}

export default {
  install(app: App) {
    app.directive("focus", {
      mounted(el: HTMLElement) {
        el.focus();
      },
    });
  },
} as Plugin;
