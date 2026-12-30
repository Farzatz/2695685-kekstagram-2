import { getData } from './api.js';
import{debounce} from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const FILTER_DEBOUNCE_DELAY = 500;
let allPhotosData = [];

// Функция для показа блока фильтров
const showFiltersBlock = () => {
  const filtersBlock = document.querySelector('.img-filters');
  if (filtersBlock) {
    filtersBlock.classList.remove('img-filters--inactive');
    return true;
  }
  return false;
};

const renderThumbs = (thumbsList) => {
  const template = document.querySelector('#picture').content.querySelector('a');
  const picturesContainer = document.querySelector('.pictures');

  if (!template || !picturesContainer) {
    return;
  }

  picturesContainer.querySelectorAll('.picture').forEach((element) => element.remove());

  const fragment = document.createDocumentFragment();

  thumbsList.forEach((data, index) => {
    const element = template.cloneNode(true);
    const img = element.querySelector('.picture__img');
    const likes = element.querySelector('.picture__likes');
    const comments = element.querySelector('.picture__comments');
    const originalIndex = allPhotosData.findIndex((photo) => photo === data);

    if (img) {
      img.src = data.url;
      img.alt = data.description || 'Фотография пользователя';
    }
    if (likes) {
      likes.textContent = data.likes;
    }
    if (comments) {
      comments.textContent = data.comments?.length || 0;
    }
    element.dataset.id = originalIndex >= 0 ? originalIndex : index;
    fragment.appendChild(element);
  });
  picturesContainer.appendChild(fragment);

  showFiltersBlock();
};

const getRandomPhotos = (photos, count = RANDOM_PHOTOS_COUNT) => {
  const shuffled = [...photos].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, photos.length));
};

const sortByComments = (photos) =>
  [...photos].sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));


let currentFilter = 'default';
let isDataLoaded = false;
let activeFilterButton = null;

const applyFilter = () => {
  if (!isDataLoaded || !allPhotosData.length) {
    return;
  }

  let filteredPhotos = [];

  switch (currentFilter) {
    case 'random':
      filteredPhotos = getRandomPhotos(allPhotosData, RANDOM_PHOTOS_COUNT);
      break;
    case 'discussed':
      filteredPhotos = sortByComments(allPhotosData);
      break;
    default:
      filteredPhotos = allPhotosData;
  }

  renderThumbs(filteredPhotos);
};

const debouncedApplyFilter = debounce(applyFilter, FILTER_DEBOUNCE_DELAY);

const showDataError = () => {
  const errorTemplate = document.querySelector('#data-error');
  if (!errorTemplate) {
    return;
  }

  document.querySelector('.data-error')?.remove();

  const errorElement = errorTemplate.content.cloneNode(true).firstElementChild;
  if (errorElement) {
    document.body.appendChild(errorElement);
  }
};

const setupFilterHandlers = () => {
  if (!showFiltersBlock()) {
    return false;
  }

  const filterButtons = document.querySelectorAll('.img-filters__button');
  const defaultFilterButton = document.getElementById('filter-default');

  if (!filterButtons.length) {
    return false;
  }

  filterButtons.forEach((button) => {
    if (button.dataset.filterHandlerAttached) {
      return;
    }

    button.addEventListener('click', (evt) => {
      const filterButton = evt.currentTarget;
      if (activeFilterButton) {
        activeFilterButton.classList.remove('img-filters__button--active');
      }

      filterButton.classList.add('img-filters__button--active');
      activeFilterButton = filterButton;

      currentFilter = filterButton.id.replace('filter-', '');

      debouncedApplyFilter();
    });
    button.dataset.filterHandlerAttached = 'true';
  });

  activeFilterButton = document.querySelector('.img-filters__button--active');
  if (!activeFilterButton && defaultFilterButton) {
    defaultFilterButton.classList.add('img-filters__button--active');
    activeFilterButton = defaultFilterButton;
  }

  return true;
};

const loadThumbsFromServer = async () => {
  if (isDataLoaded) {
    applyFilter();
    setupFilterHandlers();
    return allPhotosData;
  }

  try {
    allPhotosData = await getData('/data');
    isDataLoaded = true;

    applyFilter();
    setupFilterHandlers();
    return allPhotosData;
  } catch {
    showDataError();
    return [];
  }
};

export { renderThumbs, loadThumbsFromServer, setupFilterHandlers };
