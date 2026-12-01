import { createRouter, createWebHistory } from 'vue-router'

import ReceiveCard from '../components/ReceiveCard.vue'
import SendCard from '../components/SendCard.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/',
      component: SendCard
    },
    {
      path: '/receive',
      component: ReceiveCard
    }
  ]
})

export default router