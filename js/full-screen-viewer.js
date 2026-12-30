import { isEscapeKey } from './util.js';
import {
  getBigPicture,
  getBody,
  getCommentsContainer,
  getCommentCountElement,
  getCommentsLoaderElement,
  getShownCommentCountElement,
  getTotalCommentCountElement,
  getLikesCountElement,
  getCaptionElement,
  getImageElement,
  getOverlay
} from './dom.js';

const COMMENTS_PER_PAGE = 5;
let currentCommentsShown = 0;

let cachedBigPicture = null;

const closeFullScreen = () => {
  const body = getBody();
  const editOverlay = getOverlay();

  if (cachedBigPicture) {
    cachedBigPicture.classList.add('hidden');
  }
  if (body && (!editOverlay || editOverlay.classList.contains('hidden'))) {
    body.classList.remove('modal-open');
  }
  currentCommentsShown = 0;
};

const setupCloseHandlers = () => {
  if (!cachedBigPicture) {
    return;
  }

  const closeButton = cachedBigPicture.querySelector('.big-picture__cancel');
  if (!closeButton) {
    return;
  }

  closeButton.addEventListener('click', closeFullScreen);

  document.addEventListener('keydown', (evt) => {
    if (isEscapeKey(evt) && !cachedBigPicture.classList.contains('hidden')) {
      evt.preventDefault();
      closeFullScreen();
    }
  });
};

const updateCommentCount = (shown, total) => {
  const shownElement = getShownCommentCountElement();
  const totalElement = getTotalCommentCountElement();

  if (!shownElement || !totalElement) {
    return;
  }

  shownElement.textContent = shown;
  totalElement.textContent = total;
};

const createCommentElement = (comment) => {
  const commentElement = document.createElement('li');
  commentElement.className = 'social__comment';

  const img = document.createElement('img');
  img.className = 'social__picture';
  img.src = comment.avatar;
  img.alt = comment.name;

  const textElement = document.createElement('p');
  textElement.className = 'social__text';
  textElement.textContent = comment.message;

  commentElement.appendChild(img);
  commentElement.appendChild(textElement);

  return commentElement;
};

const renderComments = (comments) => {
  const commentsContainer = getCommentsContainer();
  const totalComments = comments.length;

  const endIndex = Math.min(currentCommentsShown + COMMENTS_PER_PAGE, totalComments);
  const commentsToShow = comments.slice(currentCommentsShown, endIndex);

  commentsToShow.forEach((comment) => {
    const commentElement = createCommentElement(comment);
    commentsContainer.appendChild(commentElement);
  });

  currentCommentsShown = endIndex;
  updateCommentCount(currentCommentsShown, totalComments);

  const commentsLoaderElement = getCommentsLoaderElement();
  if (currentCommentsShown >= totalComments && commentsLoaderElement) {
    commentsLoaderElement.classList.add('hidden');
  }
};

const fillPostData = (photoData) => {
  const imageElement = getImageElement();
  const likesElement = getLikesCountElement();
  const totalCommentsElement = getTotalCommentCountElement();
  const captionElement = getCaptionElement();

  if (imageElement) {
    imageElement.src = photoData.url;
    imageElement.alt = photoData.description || 'Фотография пользователя';
  }
  if (likesElement) {
    likesElement.textContent = photoData.likes;
  }
  if (totalCommentsElement) {
    totalCommentsElement.textContent = photoData.comments.length;
  }
  if (captionElement) {
    captionElement.textContent = photoData.description || '';
  }
};

const showInterfaceElements = () => {
  const commentCountElement = getCommentCountElement();
  const commentsLoaderElement = getCommentsLoaderElement();

  if (commentCountElement) {
    commentCountElement.classList.remove('hidden');
  }
  if (commentsLoaderElement) {
    commentsLoaderElement.classList.remove('hidden');
  }
};

const clearComments = () => {
  const commentsContainer = getCommentsContainer();
  if (commentsContainer) {
    commentsContainer.replaceChildren();
  }
  currentCommentsShown = 0;
};

const setupLoadMoreHandler = () => {
  const commentsLoaderElement = getCommentsLoaderElement();
  if (!commentsLoaderElement) {
    return;
  }

  commentsLoaderElement.addEventListener('click', () => {
    const savedComments = cachedBigPicture?.dataset.currentComments;
    if (savedComments) {
      renderComments(JSON.parse(savedComments));
    }
  });
};

const openFullScreen = (photoData) => {
  if (!cachedBigPicture) {
    throw new Error('Элемент .big-picture не найден в DOM');
  }

  cachedBigPicture.dataset.currentComments = JSON.stringify(photoData.comments);

  fillPostData(photoData);

  showInterfaceElements();

  clearComments();

  renderComments(photoData.comments);

  cachedBigPicture.classList.remove('hidden');
  getBody().classList.add('modal-open');
};

const initGallery = () => {
  cachedBigPicture = getBigPicture();

  if (!cachedBigPicture) {
    throw new Error('Элемент .big-picture не найден в DOM при инициализации');
  }

  setupCloseHandlers();
  setupLoadMoreHandler();
};

const initThumbnailHandlers = (photoDataList) => {
  const picturesContainer = document.querySelector('.pictures');

  if (!picturesContainer) {
    return;
  }

  picturesContainer.addEventListener('click', (evt) => {
    const thumbnail = evt.target.closest('.picture');
    if (!thumbnail) {
      return;
    }

    const index = Number(thumbnail.dataset.id);
    const photoData = photoDataList[index];

    if (photoData) {
      openFullScreen(photoData);
    }
  });
};

export {initGallery, initThumbnailHandlers};
