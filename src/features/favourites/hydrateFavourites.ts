import type {AppDispatch} from '../../app/store';
import {
  favouritesLoaded,
  favouritesLoading,
  favouritesPersistenceFailed,
} from './favouritesSlice';
import {loadFavourites} from './favouritesStorage';

export async function hydrateFavouritesForUser(
  dispatch: AppDispatch,
  userId: number,
) {
  dispatch(favouritesLoading(userId));
  try {
    const favourites = await loadFavourites(userId);
    dispatch(favouritesLoaded({userId, favourites}));
  } catch {
    dispatch(favouritesLoaded({userId, favourites: []}));
    dispatch(
      favouritesPersistenceFailed('Saved favourites could not be loaded on this device.'),
    );
  }
}
