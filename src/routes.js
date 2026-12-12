import HomePage from './pages/HomePage.vue';
import TasksPage from './pages/TasksPage.vue';
import AboutPage from './pages/AboutPage.vue';
import HelpPage from './pages/HelpPage.vue';
import ServerDataPage from './pages/ServerDataPage.vue';

const routes = [
  { path: '/', component: HomePage },
  { path: '/tasks/', component: TasksPage },
  { path: '/about/', component: AboutPage },
  { path: '/help/', component: HelpPage },
  { path: '/server-data/', component: ServerDataPage },
];

export default routes;