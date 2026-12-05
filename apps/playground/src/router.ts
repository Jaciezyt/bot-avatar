import { createRouter, createWebHashHistory } from 'vue-router';

// Hash routing: the built site is static and works from any folder.
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/Home.vue') },
    { path: '/maker', name: 'maker', component: () => import('./views/Maker.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
