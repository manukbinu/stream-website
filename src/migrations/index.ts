import * as migration_20261218_123927_initial from './20261218_123927_initial';
import * as migration_20261218_143000_privacy_page from './20261218_143000_privacy_page';
import * as migration_20261222_050904_page_design from './20261222_050904_page_design';

export const migrations = [
  {
    up: migration_20261218_123927_initial.up,
    down: migration_20261218_123927_initial.down,
    name: '20261218_123927_initial',
  },
  {
    up: migration_20261218_143000_privacy_page.up,
    down: migration_20261218_143000_privacy_page.down,
    name: '20261218_143000_privacy_page',
  },
  {
    up: migration_20261222_050904_page_design.up,
    down: migration_20261222_050904_page_design.down,
    name: '20261222_050904_page_design'
  },
];
