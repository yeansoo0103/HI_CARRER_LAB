import { useState } from "react";
import { LOGIN_REQUIRED, type Fav } from "../lib/api";
import { useAccount } from "./AuthProvider";

export default function FavoriteButton(fav: Fav) {
  const { favorites, toggle, openLogin, busy, ready } = useAccount();
  const [error, setError] = useState("");
  const saved = favorites.some((f) => f.type === fav.type && f.id === fav.id);
  return (
    <span className="favorite-wrap">
      <button
        type="button"
        className="star-button"
        disabled={busy || !ready}
        aria-pressed={saved}
        aria-label={saved ? "즐겨찾기 해제" : "즐겨찾기 추가"}
        onClick={async (event) => {
          event.stopPropagation();
          setError("");
          try {
            await toggle(fav);
          } catch (e) {
            if ((e as Error).message === LOGIN_REQUIRED)
              openLogin("로그인하면 즐겨찾기를 저장할 수 있어요");
            else setError((e as Error).message);
          }
        }}
      >
        {saved ? "★" : "☆"}
      </button>
      {error && (
        <small className="validation" role="alert">
          {error}
        </small>
      )}
    </span>
  );
}
