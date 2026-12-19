import styles from "./rope-entrance.module.css";

export default function FarmerScene({ pull = 0, opened = false, children }) {
  return (
    <div
      className={styles.scene}
      data-open={opened}
      style={{ "--pull": `${pull}px`, "--lean": `${pull / 20}deg` }}
    >
      <div className={styles.halo} />
      <svg
        viewBox="0 0 560 460"
        fill="none"
        className={styles.farmer}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="farmer-shirt"
            x1="210"
            y1="190"
            x2="330"
            y2="340"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#c4a0f5" />
            <stop offset="1" stopColor="#7850b8" />
          </linearGradient>
          <linearGradient
            id="farmer-hat"
            x1="190"
            y1="130"
            x2="310"
            y2="160"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#f8d49b" />
            <stop offset="1" stopColor="#bc864c" />
          </linearGradient>
          <linearGradient
            id="farmer-pot"
            x1="110"
            y1="340"
            x2="170"
            y2="410"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#8664aa" />
            <stop offset="1" stopColor="#382649" />
          </linearGradient>
        </defs>
        <ellipse
          cx="282"
          cy="413"
          rx="178"
          ry="19"
          fill="#08040f"
          opacity=".45"
        />
        <path d="M61 412h440" stroke="#d8b8ff" strokeOpacity=".2" />
        <path
          d="M85 403c77-68 152-80 235-48 62 24 111 32 158 12"
          stroke="#ac80dc"
          strokeOpacity=".13"
        />
        <path
          d="M115 350h60l-8 53c-12 9-34 9-45 0l-7-53Z"
          fill="url(#farmer-pot)"
        />
        <ellipse cx="145" cy="350" rx="31" ry="8" fill="#b294cb" />
        <path
          d="M145 347v-55"
          stroke="#b9cda6"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M144 325c-25 1-34-16-35-30 24 0 35 14 35 30Z" fill="#899f7b" />
        <path d="M146 311c-2-24 12-39 31-43 4 22-10 38-31 43Z" fill="#c3d3ad" />
        <g className={styles.person}>
          <path d="m237 307-11 76 27 4 25-72" fill="#342741" />
          <path d="m282 310 16 77 28-4-9-86" fill="#4a365e" />
          <path d="m225 378-10 19c-3 7 2 12 10 12h34l-5-28" fill="#e2c79f" />
          <path d="m300 380 2 29h40c9 0 11-10 4-15l-23-16" fill="#e2c79f" />
          <path
            d="m231 226-12 84c25 20 73 25 106-6l-16-83-78 5Z"
            fill="url(#farmer-shirt)"
          />
          <path d="m241 222-6 83c20 17 50 19 73-2l-17-82" fill="#4a365e" />
          <path d="m241 224 3 30m45-30 9 30" stroke="#e5caff" strokeWidth="7" />
          <rect x="250" y="264" width="42" height="33" rx="7" fill="#6e4e8e" />
          <path d="M270 211v20c9 9 20 5 25-2l-5-25" fill="#c78b69" />
          <path
            d="M252 152c-8 28-2 60 21 64 24 5 38-16 37-42l-5-25"
            fill="#e6b28c"
          />
          <path
            d="M254 166c4-17 13-18 28-16 16 2 18 13 26 16l-4-27-47-3-3 30Z"
            fill="#342536"
          />
          <path
            d="M281 177v11l5 1"
            stroke="#ba7c60"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M275 196c7 4 15 3 20-1"
            stroke="#603c37"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="270" cy="176" r="2.5" fill="#342536" />
          <circle cx="295" cy="175" r="2.5" fill="#342536" />
          <path
            d="M227 152c5-8 23-12 32-13l3-26c10-14 29-12 40 1l7 26c15 4 23 8 27 15-23 18-80 17-109-3Z"
            fill="url(#farmer-hat)"
          />
          <path d="M259 136c15 7 33 8 49 3" stroke="#735047" strokeWidth="8" />
          <path
            d="m230 237-23 36c-6 10 3 23 14 19l41-16"
            stroke="#a37acc"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="m301 231 19 30 27-15"
            stroke="#bd9ae2"
            strokeWidth="24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m252 279 16-6m72-24 17-10"
            stroke="#e6b28c"
            strokeWidth="15"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M270 274 355 236Q398 218 412 169"
          stroke="#efcfa1"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M270 274 355 236Q398 218 412 169"
          stroke="#886544"
          strokeWidth="1.5"
          strokeDasharray="2 6"
        />
        <circle
          cx="414"
          cy="158"
          r="15"
          fill="#261934"
          stroke="#b69bcf"
          strokeWidth="4"
        />
        <circle cx="414" cy="158" r="5" fill="#d8bcf4" />
        <g
          className={styles.ropeTail}
          style={{
            transform: `translate(428px, 159px) scaleY(${1 + pull / 120})`,
          }}
        >
          <path
            d="M0 0V120"
            stroke="#efcfa1"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M0 0V120"
            stroke="#886544"
            strokeWidth="1.5"
            strokeDasharray="2 6"
          />
        </g>
        {opened && (
          <ellipse
            cx="428"
            cy="300"
            rx="14"
            ry="20"
            stroke="#efcfa1"
            strokeWidth="5"
          />
        )}
        <path
          d="M412 138V62"
          stroke="#b69bcf"
          strokeWidth="2"
          strokeOpacity=".3"
        />
        <path
          d="m402 60 10-14 10 14"
          stroke="#cfb2e8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="414"
          cy="158"
          r="28"
          stroke="#d8bcf4"
          strokeOpacity=".12"
          strokeDasharray="3 8"
        />
        <path
          d="m467 349 4-10 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"
          fill="#d5b2fa"
          opacity=".6"
        />
        <circle cx="171" cy="192" r="3" fill="#d5b2fa" opacity=".4" />
        <circle cx="366" cy="90" r="2" fill="#d5b2fa" opacity=".4" />
      </svg>
      {children}
    </div>
  );
}
