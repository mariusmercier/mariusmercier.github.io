import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { faLinkedinIn } from '@fortawesome/free-brands-svg-icons/faLinkedinIn';
import { faEnvelope } from '@fortawesome/free-regular-svg-icons/faEnvelope';
import { faBluesky } from '@fortawesome/free-brands-svg-icons/faBluesky';
// See https://fontawesome.com/icons?d=gallery&s=brands,regular&m=free
// to add other icons.

// In the order the footer lists them. The email shows its address, the others their label.
const data = [
  {
    link: 'mailto:mariusmercier1@gmail.com',
    label: 'Email',
    icon: faEnvelope,
  },
  {
    link: 'https://github.com/mariusmercier/',
    label: 'GitHub',
    icon: faGithub,
  },
  {
    link: 'https://bsky.app/profile/mariusmercier.bsky.social',
    label: 'Bluesky',
    icon: faBluesky,
  },
  {
    link: 'https://www.linkedin.com/in/marius-m-b06775163/',
    label: 'LinkedIn',
    icon: faLinkedinIn,
  },
];

export default data;
