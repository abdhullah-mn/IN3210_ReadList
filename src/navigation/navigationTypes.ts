import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BookId } from '../features/books/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  BookDetails: { bookId: BookId };
};
