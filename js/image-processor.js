import {
  getScaleSmallerButton,
  getScaleBiggerButton,
  getScaleValueField,
  getPreviewImage,
  getEffectsList,
  getEffectLevelSlider,
  getEffectLevelValue,
  getEffectLevelContainer,
  getHashtagsInput,
  getDescriptionInput,
  getFileInput
} from './dom.js';
import { SCALE, EFFECTS, DEFAULT_EFFECT } from './data.js';

let currentEffect = DEFAULT_EFFECT;
let previewImage;
let effectLevelValue;

const getCurrentEffect = () => {
  const effectsList = getEffectsList();
  if (!effectsList) {
    return DEFAULT_EFFECT;
  }

  const activeEffect = effectsList.querySelector('.effects__radio:checked');
  return activeEffect ? activeEffect.value : DEFAULT_EFFECT;
};

const applyScaleToImage = (scalePercent) => {
  const scaleValue = scalePercent / 100;
  const scalePreviewImage = getPreviewImage();
  if (scalePreviewImage) {
    scalePreviewImage.style.transform = `scale(${scaleValue})`;
  }
};

const updateScale = (newValue) => {
  const clampedValue = Math.max(
    SCALE.MIN_VALUE,
    Math.min(SCALE.MAX_VALUE, newValue)
  );

  const valueField = getScaleValueField();
  valueField.value = `${clampedValue}%`;

  applyScaleToImage(clampedValue);
};

const applyEffectToImage = (effect, value) => {
  if (!previewImage) {
    return;
  }
  const effectConfig = EFFECTS[effect];
  if (effect === 'none' || !effectConfig.filter) {
    previewImage.style.removeProperty('filter');
    return;
  }

  const unit = effectConfig.unit || '';
  previewImage.style.filter = `${effectConfig.filter}(${value}${unit})`;
};

const createEffectSlider = (slider, effect) => {
  noUiSlider.create(slider, {
    start: [EFFECTS[effect].min],
    connect: 'lower',
    range: {
      min: EFFECTS[effect].min,
      max: EFFECTS[effect].max
    },
    step: EFFECTS[effect].step,
    format: {
      to: (value) => Math.round(value * 100) / 100, // округление до 2 знаков
      from: (value) => parseFloat(value)
    }
  });
};

const addSliderEventListeners = (slider) => {
  slider.noUiSlider.on('update', (values, handle) => {
    const effectConfig = EFFECTS[currentEffect];
    const value = Number(values[handle]);
    if (effectLevelValue) {
      effectLevelValue.textContent = `${value}${effectConfig.unit}`;
      effectLevelValue.value = value;
    }

    applyEffectToImage(currentEffect, value);
  });
};

const initEffectSlider = () => {
  const slider = getEffectLevelSlider();
  const container = getEffectLevelContainer();
  previewImage = getPreviewImage();
  effectLevelValue = getEffectLevelValue();

  if (!slider || !container) {
    // eslint-disable-next-line no-console
    console.warn('Элементы слайдера эффекта не найдены');
    return;
  }

  try {
    container.classList.add('hidden');

    createEffectSlider(slider, DEFAULT_EFFECT);

    addSliderEventListeners(slider);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Ошибка инициализации слайдера эффекта:', error);
  }
};

const updateEffectSlider = (effect) => {
  const slider = getEffectLevelSlider();
  const container = getEffectLevelContainer();

  if (!slider || !slider.noUiSlider || !container || !effectLevelValue) {
    return;
  }

  currentEffect = effect;
  const effectConfig = EFFECTS[effect];

  if (effect === 'none') {
    container.classList.add('hidden');
    if (previewImage) {
      previewImage.style.removeProperty('filter');
    }
    effectLevelValue.textContent = '0';
    effectLevelValue.value = '0';

    slider.noUiSlider.set(0);
  } else {
    slider.noUiSlider.updateOptions({
      range: { min: effectConfig.min, max: effectConfig.max },
      step: effectConfig.step,
      start: [effectConfig.max]
    });

    container.classList.remove('hidden');
    effectLevelValue.textContent = `${effectConfig.max}${effectConfig.unit}`;

    applyEffectToImage(effect, effectConfig.max);
  }
};

const resetScale = () => {
  updateScale(SCALE.DEFAULT_VALUE);
};

const resetEffect = () => {
  const effectsList = getEffectsList();
  if (!effectsList) {
    return;
  }

  const effectButtons = effectsList.querySelectorAll('.effects__radio');
  effectButtons.forEach((button) => {
    button.checked = false;
  });


  const originalEffectButton = effectsList.querySelector('#effect-none');
  if (originalEffectButton) {
    originalEffectButton.checked = true;
  }

  updateEffectSlider('none');

  const valueDisplay = getEffectLevelValue();
  if (valueDisplay) {
    valueDisplay.value = '0';
  }
};

const initEffectsControls = () => {
  const effectsList = getEffectsList();
  if (!effectsList) {
    return;
  }

  effectsList.addEventListener('change', (e) => {
    if (e.target.matches('.effects__radio')) {
      updateEffectSlider(e.target.value);
    }
  });
};

const initScaleControls = () => {
  const smallerButton = getScaleSmallerButton();
  const biggerButton = getScaleBiggerButton();
  const valueField = getScaleValueField();

  valueField.value = `${SCALE.DEFAULT_VALUE}%`;
  applyScaleToImage(SCALE.DEFAULT_VALUE);

  if (smallerButton) {
    smallerButton.addEventListener('click', () => {
      const currentValue = parseInt(valueField.value, 10);
      updateScale(currentValue - SCALE.STEP);
    });
  }

  if (biggerButton) {
    biggerButton.addEventListener('click', () => {
      const currentValue = parseInt(valueField.value, 10);
      updateScale(currentValue + SCALE.STEP);
    });
  }

  initEffectSlider();

  initEffectsControls();

  updateEffectSlider(DEFAULT_EFFECT);
};

const resetImageFormState = () => {
  resetScale();

  resetEffect();

  const hashtagsInput = getHashtagsInput();
  const descriptionInput = getDescriptionInput();
  if (hashtagsInput) {
    hashtagsInput.value = '';
  }
  if (descriptionInput) {
    descriptionInput.value = '';
  }

  const fileInput = getFileInput();
  if (fileInput) {
    fileInput.value = '';
  }

  const resetPreviewImage = getPreviewImage();
  if (resetPreviewImage) {
    resetPreviewImage.src = 'img/upload-default-image.jpg';
  }

  const effectPreviews = document.querySelectorAll('.effects__preview');
  effectPreviews.forEach((effectPreview) => {
    effectPreview.style.removeProperty('background-image');
  });
};

export { initScaleControls, resetImageFormState, getCurrentEffect };
