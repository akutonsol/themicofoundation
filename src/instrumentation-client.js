import { initBotId } from 'botid/client/core'

// Forms Vercel BotID watches. Each route here must also call blockBots().
initBotId({
  protect: [
    { path: '/api/donate', method: 'POST' },
    { path: '/api/contact', method: 'POST' },
    { path: '/api/newsletter', method: 'POST' },
    { path: '/api/endowment', method: 'POST' },
    { path: '/api/pledge', method: 'POST' },
    { path: '/api/sponsorship', method: 'POST' },
    { path: '/api/community', method: 'POST' },
    { path: '/api/visit-counter', method: 'POST' },
    { path: '/api/mucfa/session', method: 'POST' },
    { path: '/api/mucfa/import', method: 'POST' },
  ],
})
