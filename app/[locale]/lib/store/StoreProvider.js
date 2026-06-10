"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import AuthHydrator from "./AuthHydrator";
import { makeStore } from "./store";

export default function StoreProvider({ children, preloadedState }) {
  const [store] = useState(() => makeStore(preloadedState));

  return (
    <Provider store={store}>
      <AuthHydrator />
      {children}
    </Provider>
  );
}
