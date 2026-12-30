const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;

const getHashtagValidationError = (value) => {
  if (!value.trim()) {
    return null;
  }

  const hashtags = value.trim().split(/\s+/);
  if (hashtags.length > MAX_HASHTAGS_COUNT) {
    return 'Нельзя указать больше пяти хэштегов';
  }

  const seenHashtags = new Set();
  for (const hashtag of hashtags) {
    if (!hashtag.startsWith('#')) {
      return 'Хэштег должен начинаться с символа #';
    }
    if (hashtag.length === 1) {
      return 'Хэштег не может состоять только из одной решётки';
    }
    if (hashtag.length > MAX_HASHTAG_LENGTH) {
      return 'Максимальная длина хэштега — 20 символов';
    }
    const tagContent = hashtag.slice(1);
    if (!/^[a-zA-Zа-яА-Я0-9]+$/.test(tagContent)) {
      return 'Хэштег может содержать только буквы и цифры после решётки';
    }

    const lowerHashtag = hashtag.toLowerCase();
    if (seenHashtags.has(lowerHashtag)) {
      return 'Один и тот же хэштег не может быть использован дважды';
    }
    seenHashtags.add(lowerHashtag);
  }
  return null;
};

const validateHashtags = (value) => getHashtagValidationError(value) === null;

const getHashtagError = (value) => {
  if (!value.trim()) {
    return true;
  }
  return getHashtagValidationError(value) || 'Неверный формат хэштегов';
};

const initValidation = (uploadForm, hashtagsInput, descriptionInput) => {
  let pristine;
  if (typeof Pristine !== 'undefined' && uploadForm) {
    pristine = new Pristine(uploadForm, {
      classTo: 'img-upload__field-wrapper',
      errorClass: 'img-upload__field-wrapper--error',
      successClass: 'img-upload__field-wrapper--valid',
      errorTextParent: 'img-upload__field-wrapper',
      errorTextTag: 'div',
      errorTextClass: 'img-upload__field-wrapper--error'
    });

    if (hashtagsInput) {
      pristine.addValidator(
        hashtagsInput,
        validateHashtags,
        getHashtagError,
        2,
        true
      );
    }

    if (descriptionInput) {
      pristine.addValidator(
        descriptionInput,
        (value) => value.length <= MAX_COMMENT_LENGTH,
        'Длина комментария не может превышать 140 символов',
        1,
        false
      );
    }
  }
  return pristine;
};

export {validateHashtags, getHashtagError, initValidation };
