const sounds = {
  pop: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  send: 'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  error: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3'
};

export const playSound = (name: keyof typeof sounds) => {
  const audio = new Audio(sounds[name]);
  audio.volume = 0.2;
  audio.play().catch(() => {
    // Ignore errors if browser blocks autoplay
  });
};
