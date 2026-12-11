// First: drops the ?moved=1 the old domain's redirect adds, before the router is created (its
// hash history takes the current path + query as its base).
import './lib/move-init';
import { createApp } from 'vue';
import { BotAvatarPlugin } from '@bot-avatar/vue';
import App from './App.vue';
import { router } from './router';
import './styles/tokens.css';
import './styles/base.css';
import './styles/code.css';
import './styles/prose.css';

createApp(App).use(router).use(BotAvatarPlugin).mount('#app');
