import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/lexend/400.css';
import '@fontsource/lexend/500.css';
import '@fontsource/lexend/600.css';
import './styles/main.css';

import { register, start } from './core/router.js';
import { homeScreen } from './screens/home.js';
import { menuScreen } from './screens/menu.js';
import { teacherScreen } from './screens/teacher.js';
import { comingSoon } from './screens/comingSoon.js';
import { tracingScreen } from './screens/tracing.js';
import { rewardScreen } from './screens/reward.js';

register('home', homeScreen);
register('menu', menuScreen);
register('guru', teacherScreen);
register('huruf', tracingScreen);
register('pujian', rewardScreen);
register('rutinitas', comingSoon('Rutinitas Harian')); // Fase 4

// Ikuti setelan "kurangi gerakan" perangkat
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('reduce-motion');
}

start(document.getElementById('app'));
