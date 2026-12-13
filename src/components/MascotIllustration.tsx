import React from 'react';
import { motion } from 'motion/react';
import { MascotPose } from '../types/portfolio';

interface MascotIllustrationProps {
  pose: MascotPose;
  inverted?: boolean;
}

export const MascotIllustration: React.FC<MascotIllustrationProps> = ({
  pose,
  inverted = false,
}) => {
  const ink = '#141414';
  const paper = '#F4F1EA';
  const paperShade = '#E2DDD1';
  const skin = '#E6BE9A';
  const skinShadow = '#CA9B76';
  const skinHighlight = '#F3D6BC';
  const accent = inverted ? '#141414' : '#FF3B00';
  const pinColor = '#FF3B00';
  const ochre = '#FACC15';
  const coatDark = '#15161B';
  const coatMid = '#23252E';
  const coatLapel = '#363947';
  const trouser = '#1B1C23';
  const trouserShade = '#121318';

  const uid = `${pose}-${inverted ? 'inv' : 'reg'}`;

  return (
    <motion.svg
      viewBox="0 0 340 390"
      animate={{ y: [0, -4, 0] }}
      transition={{ repeat: Infinity, duration: 4.6, ease: 'easeInOut' }}
      className="w-52 sm:w-60 md:w-[264px] h-auto select-none drop-shadow-[0_24px_38px_rgba(6,7,9,0.52)] overflow-visible"
      aria-label={`Krishna Kumar illustrated creative director avatar in ${pose} pose`}
    >
      <defs>
        <linearGradient id={`blazer-${uid}`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor={coatMid} />
          <stop offset="60%" stopColor={coatDark} />
          <stop offset="100%" stopColor="#0E0F14" />
        </linearGradient>

        <linearGradient id={`knit-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={paper} />
          <stop offset="100%" stopColor={paperShade} />
        </linearGradient>

        <linearGradient id={`lens-clear-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#DCE6F2" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
        </linearGradient>

        <radialGradient id={`floor-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#060709" stopOpacity="0.55" />
          <stop offset="68%" stopColor="#060709" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#060709" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Clean Grounded Contact Shadow */}
      <ellipse cx="170" cy="370" rx="80" ry="11" fill={`url(#floor-${uid})`} />

      {/* Grounded Studio Stance: Tailored Tapered Trousers & Minimalist Cream Sneakers */}
      <g>
        {/* Left Leg (Relaxed Natural Stance) */}
        <path
          d="M133 238 L121 341 L148 342 L166 244 Z"
          fill={trouser}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Right Leg */}
        <path
          d="M207 238 L219 341 L192 342 L174 244 Z"
          fill={trouser}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Inner trouser shadow & crisp center crease */}
        <path
          d="M156 250 L146 336 M184 250 L194 336"
          fill="none"
          stroke={trouserShade}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M140 258 L133 328 M200 258 L207 328"
          fill="none"
          stroke={paper}
          strokeOpacity="0.16"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Crisp Trouser Cuffs */}
        <rect
          x="120"
          y="335"
          width="29"
          height="7"
          rx="2"
          fill={coatMid}
          stroke={ink}
          strokeWidth="2.2"
        />
        <rect
          x="191"
          y="335"
          width="29"
          height="7"
          rx="2"
          fill={coatMid}
          stroke={ink}
          strokeWidth="2.2"
        />

        {/* Left Minimalist Leather Sneaker (Angled Naturally) */}
        <path
          d="M98 355 Q100 340 121 341 L147 343 L149 364 Q120 367 96 361 Z"
          fill={paper}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M97 359 L148 359" stroke={ink} strokeWidth="2.1" />
        <rect x="140" y="344" width="6.5" height="9" rx="1.5" fill={accent} />
        <line
          x1="114"
          y1="346"
          x2="127"
          y2="347"
          stroke={ink}
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Right Minimalist Leather Sneaker */}
        <path
          d="M242 355 Q240 340 219 341 L193 343 L191 364 Q220 367 244 361 Z"
          fill={paper}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M192 359 L243 359" stroke={ink} strokeWidth="2.1" />
        <rect x="193.5" y="344" width="6.5" height="9" rx="1.5" fill={accent} />
        <line
          x1="226"
          y1="346"
          x2="213"
          y2="347"
          stroke={ink}
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Tailored Creative-Director Blazer + Warm Cream Mock-Neck */}
      <g>
        {/* Cream Mock-Neck Knit Base */}
        <path
          d="M114 134 Q170 124 226 134 L217 244 Q170 252 123 244 Z"
          fill={`url(#knit-${uid})`}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Subtle knit shadow curve */}
        <path
          d="M148 168 Q170 179 192 168"
          fill="none"
          stroke={paperShade}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* High Mock-Neck Collar */}
        <path
          d="M151 116 L189 116 L192 135 Q170 142 148 135 Z"
          fill={paper}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M153 126 Q170 131 187 126"
          fill="none"
          stroke={paperShade}
          strokeWidth="1.5"
        />

        {/* Structured Open Obsidian Blazer Panels */}
        <path
          d="M108 139 Q126 125 152 128 L146 247 L113 241 Q103 190 108 139 Z"
          fill={`url(#blazer-${uid})`}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M232 139 Q214 125 188 128 L194 247 L227 241 Q237 190 232 139 Z"
          fill={`url(#blazer-${uid})`}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Sharp Architectural Notched Lapels */}
        <path
          d="M151 128 L132 154 L142 161 L134 171 L147 220"
          fill="none"
          stroke={coatLapel}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M189 128 L208 154 L198 161 L206 171 L193 220"
          fill="none"
          stroke={coatLapel}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Subtle Chest Pocket Welt */}
        <line
          x1="204"
          y1="184"
          x2="221"
          y2="186"
          stroke={coatLapel}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Signature Vermilion Square Lapel Pin */}
        <rect
          x="197"
          y="153"
          width="7.5"
          height="7.5"
          rx="1.2"
          fill={pinColor}
          stroke={paper}
          strokeWidth="1"
        />
      </g>

      {/* Clean-Shaven Head, Modern Fade Hair, Clear Designer Optical Frames & Expressive Eyes */}
      <g>
        {/* Neck & Warm Chin Shadow */}
        <path
          d="M158 98 L182 98 L184 121 Q170 126 156 121 Z"
          fill={skin}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M158 100 Q170 112 182 100 L182 108 Q170 118 158 108 Z"
          fill={skinShadow}
        />

        {/* Clean Natural Ears */}
        <path
          d="M138 69 Q131 69 132 79 Q133 87 140 85"
          fill={skin}
          stroke={ink}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M136 74 Q134 78 137 81"
          fill="none"
          stroke={skinShadow}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M202 69 Q209 69 208 79 Q207 87 200 85"
          fill={skin}
          stroke={ink}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M204 74 Q206 78 203 81"
          fill="none"
          stroke={skinShadow}
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Sculpted Clean-Shaven Editorial Face */}
        <path
          d="M139 64 Q139 32 170 32 Q201 32 201 64 L199 84 Q196 103 170 109 Q144 103 141 84 Z"
          fill={skin}
          stroke={ink}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Soft Cheek Highlights & Clean-Shaven Jaw Contour */}
        <ellipse cx="152" cy="78" rx="6" ry="3.2" fill={skinHighlight} opacity="0.55" />
        <ellipse cx="188" cy="78" rx="6" ry="3.2" fill={skinHighlight} opacity="0.55" />
        <path
          d="M143 86 Q147 101 170 107 Q193 101 197 86 Q191 98 170 103 Q149 98 143 86 Z"
          fill={skinShadow}
          opacity="0.48"
        />
        <path
          d="M165 100 Q170 102 175 100"
          fill="none"
          stroke={skinShadow}
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Clean Nose Contour */}
        <path
          d="M170 64 L168 78 Q171 81 174 78"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Confident Natural Half-Smile */}
        <path
          d={
            pose === 'juggling'
              ? 'M161 90 Q170 96 179 89'
              : 'M162 90 Q170 94 178 89'
          }
          fill="none"
          stroke="#6F3B2C"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Sharp Expressive Eyes (Clear & Lively) */}
        <g>
          <ellipse cx="154" cy="67" rx="4.2" ry="3.6" fill="#FFFFFF" />
          <circle cx="154.5" cy="67" r="2.7" fill={ink} />
          <circle cx="153.6" cy="65.9" r="0.95" fill="#FFFFFF" />

          <ellipse cx="186" cy="67" rx="4.2" ry="3.6" fill="#FFFFFF" />
          <circle cx="185.5" cy="67" r="2.7" fill={ink} />
          <circle cx="184.6" cy="65.9" r="0.95" fill="#FFFFFF" />
        </g>

        {/* Clean Expressive Eyebrows */}
        <path
          d="M146 56 Q155 53 163 56"
          fill="none"
          stroke={ink}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M177 56 Q185 53 194 56"
          fill="none"
          stroke={ink}
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Sleek Modern Side-Swept Designer Hair (Clean Taper Sides) */}
        <path
          d="M138 66 C135 44, 144 22, 168 21 C184 19, 200 28, 202 44 C205 53, 203 61, 201 66 C198 51, 191 43, 179 42 C164 40, 149 44, 142 56 Z"
          fill="#15161B"
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M150 28 Q169 22 188 29"
          fill="none"
          stroke="#464959"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M158 34 Q173 30 189 37"
          fill="none"
          stroke="#2F313D"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Classy Thin-Rimmed Clear Studio Optical Eyewear */}
        <g>
          <rect
            x="142"
            y="59"
            width="23"
            height="16"
            rx="4.5"
            fill={`url(#lens-clear-${uid})`}
            stroke={ink}
            strokeWidth="2.1"
          />
          <rect
            x="175"
            y="59"
            width="23"
            height="16"
            rx="4.5"
            fill={`url(#lens-clear-${uid})`}
            stroke={ink}
            strokeWidth="2.1"
          />
          <path
            d="M165 64 Q170 62 175 64"
            fill="none"
            stroke="#2B2D38"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line x1="139" y1="64" x2="142" y2="64" stroke={ink} strokeWidth="2.1" />
          <line x1="198" y1="64" x2="201" y2="64" stroke={ink} strokeWidth="2.1" />
          {/* Subtle glass glint */}
          <line
            x1="146"
            y1="62"
            x2="149"
            y2="68"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <line
            x1="179"
            y1="62"
            x2="182"
            y2="68"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Pose-Specific Tailored Sleeves, Wristwatch & Refined Props */}
      {pose === 'laptop' && (
        <g>
          {/* Floating Minimalist Design Node Chip */}
          <motion.g
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
          >
            <rect
              x="40"
              y="112"
              width="62"
              height="22"
              rx="6"
              fill={coatDark}
              stroke={paper}
              strokeWidth="1.3"
            />
            <circle cx="51" cy="123" r="3" fill={pinColor} />
            <text
              x="79"
              y="126.5"
              textAnchor="middle"
              fill={paper}
              fontSize="8.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              UI / UX
            </text>
          </motion.g>

          {/* Left Arm Cradling Angled Slim Laptop */}
          <path
            d="M110 148 Q84 188 124 206"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q84 188 124 206"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Minimal Watch */}
          <rect
            x="113"
            y="198"
            width="9"
            height="10"
            rx="2"
            fill={ink}
            stroke={paper}
            strokeWidth="1"
          />

          {/* Right Hand Relaxed in Blazer Pocket */}
          <path
            d="M230 148 Q250 186 226 218"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q250 186 226 218"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Slim Angled Space-Black Studio Laptop Held in Left Arm */}
          <g transform="rotate(-7 154 198)">
            <rect
              x="104"
              y="170"
              width="86"
              height="52"
              rx="5"
              fill={coatDark}
              stroke={paper}
              strokeWidth="1.5"
            />
            <rect x="109" y="175" width="76" height="40" rx="2.5" fill="#1D1F28" />
            <rect x="115" y="181" width="26" height="16" rx="2" fill={pinColor} />
            <rect x="146" y="181" width="33" height="6" rx="1.5" fill={paper} opacity="0.88" />
            <rect x="146" y="191" width="23" height="6" rx="1.5" fill={ochre} opacity="0.92" />
            <rect x="115" y="202" width="64" height="7" rx="1.5" fill="#2C2F3C" />
            <path
              d="M96 222 L196 222 L201 229 L91 229 Z"
              fill="#CFC9BC"
              stroke={ink}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M120 202 Q129 201 131 208 L124 212 Q117 209 120 202 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      )}

      {pose === 'coding' && (
        <g>
          <motion.g
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            <rect
              x="36"
              y="108"
              width="48"
              height="24"
              rx="5"
              fill={coatDark}
              stroke={paper}
              strokeWidth="1.5"
            />
            <text
              x="60"
              y="124"
              textAnchor="middle"
              fill={pinColor}
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {'</>'}
            </text>
          </motion.g>
          <motion.g
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            <rect
              x="256"
              y="106"
              width="48"
              height="24"
              rx="5"
              fill={pinColor}
              stroke={ink}
              strokeWidth="2"
            />
            <text
              x="280"
              y="122"
              textAnchor="middle"
              fill={paper}
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {'{ }'}
            </text>
          </motion.g>

          <path
            d="M110 148 Q84 188 122 204"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q84 188 122 204"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q256 188 218 204"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q256 188 218 204"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          <rect
            x="120"
            y="170"
            width="100"
            height="56"
            rx="6"
            fill="#0A0B0E"
            stroke={paper}
            strokeWidth="1.5"
          />
          <line x1="132" y1="184" x2="170" y2="184" stroke={pinColor} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="132" y1="196" x2="202" y2="196" stroke={paper} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="132" y1="208" x2="160" y2="208" stroke={ochre} strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M108 226 L232 226 L237 234 L103 234 Z"
            fill="#CFC9BC"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M120 201 Q129 201 131 208 L124 211 Q117 208 120 201 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M220 201 Q211 201 209 208 L216 211 Q223 208 220 201 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      )}

      {pose === 'sketching' && (
        <g>
          <path
            d="M110 148 Q78 134 140 112"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q78 134 140 112"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M137 109 Q146 105 148 112 Q144 118 136 116 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />

          <path
            d="M230 148 Q248 196 196 196"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q248 196 196 196"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          <rect
            x="122"
            y="170"
            width="84"
            height="60"
            rx="5"
            transform="rotate(-6 164 200)"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="2.4"
          />
          <path
            d="M136 194 Q155 178 173 196 T193 188"
            fill="none"
            stroke={pinColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M190 192 Q199 189 202 197 Q195 202 189 198 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <line x1="184" y1="198" x2="218" y2="162" stroke={ink} strokeWidth="6" strokeLinecap="round" />
          <line x1="184" y1="198" x2="218" y2="162" stroke={ochre} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {pose === 'cube' && (
        <g>
          <path
            d="M110 148 Q94 198 136 198"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q94 198 136 198"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q246 198 204 198"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q246 198 204 198"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M133 193 Q142 193 144 200 L137 204 Q130 200 133 193 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M207 193 Q198 193 196 200 L203 204 Q210 200 207 193 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />

          <g transform="translate(145, 170)">
            <rect x="0" y="0" width="50" height="50" rx="6" fill={coatDark} stroke={paper} strokeWidth="1.5" />
            <rect x="5.5" y="5.5" width="11" height="11" rx="2" fill={pinColor} />
            <rect x="19.5" y="5.5" width="11" height="11" rx="2" fill={ochre} />
            <rect x="33.5" y="5.5" width="11" height="11" rx="2" fill={paper} />
            <rect x="5.5" y="19.5" width="11" height="11" rx="2" fill="#2563EB" />
            <rect x="19.5" y="19.5" width="11" height="11" rx="2" fill={pinColor} />
            <rect x="33.5" y="19.5" width="11" height="11" rx="2" fill="#0F766E" />
            <rect x="5.5" y="33.5" width="11" height="11" rx="2" fill={paper} />
            <rect x="19.5" y="33.5" width="11" height="11" rx="2" fill="#2563EB" />
            <rect x="33.5" y="33.5" width="11" height="11" rx="2" fill={ochre} />
          </g>
        </g>
      )}

      {pose === 'reading' && (
        <g>
          <path
            d="M110 148 Q90 200 126 200"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q90 200 126 200"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q250 200 214 200"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q250 200 214 200"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          <path
            d="M118 174 Q144 164 170 178 Q196 164 222 174 L222 226 Q196 216 170 228 Q144 216 118 226 Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="170" y1="178" x2="170" y2="228" stroke={ink} strokeWidth="2.1" />
          <line x1="130" y1="190" x2="158" y2="190" stroke={pinColor} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="130" y1="201" x2="154" y2="201" stroke={ink} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          <line x1="182" y1="190" x2="208" y2="190" stroke={ink} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          <line x1="182" y1="201" x2="202" y2="201" stroke={ink} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M115 196 Q124 196 126 203 L119 206 Q112 203 115 196 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M225 196 Q216 196 214 203 L221 206 Q228 203 225 196 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      )}

      {pose === 'chai' && (
        <g>
          {/* Left Arm Relaxed Inside Blazer Pocket */}
          <path
            d="M110 148 Q90 186 116 218"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M110 148 Q90 186 116 218"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Right Arm Lifting Warm Ceramic Chai Cup */}
          <path
            d="M230 148 Q260 186 214 168"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M230 148 Q260 186 214 168"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />

          <path
            d="M182 148 L216 148 L210 184 L188 184 Z"
            fill="#BC6439"
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M214 155 Q226 155 226 164 Q226 173 213 173"
            fill="none"
            stroke={ink}
            strokeWidth="2.3"
          />
          <path
            d="M210 164 Q219 162 221 169 Q214 173 209 169 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <motion.g
            animate={{ y: [0, -5, 0], opacity: [0.55, 1, 0.55] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          >
            <path d="M193 139 Q187 125 195 115" fill="none" stroke={paper} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M205 137 Q211 123 203 113" fill="none" stroke={paper} strokeWidth="2.2" strokeLinecap="round" />
          </motion.g>
        </g>
      )}

      {pose === 'juggling' && (
        <g>
          <path
            d="M108 148 Q70 176 82 142"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M108 148 Q70 176 82 142"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M232 148 Q270 176 258 142"
            fill="none"
            stroke={ink}
            strokeWidth="15.5"
            strokeLinecap="round"
          />
          <path
            d="M232 148 Q270 176 258 142"
            fill="none"
            stroke={coatMid}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M76 142 Q81 135 88 139 L85 147 Q77 147 76 142 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M264 142 Q259 135 252 139 L255 147 Q263 147 264 142 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="2"
          />

          <motion.circle
            cx="76"
            cy="98"
            r="13"
            fill={pinColor}
            stroke={ink}
            strokeWidth="2.4"
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 1.9, ease: 'easeInOut' }}
          />
          <motion.rect
            x="248"
            y="86"
            width="24"
            height="24"
            rx="5"
            transform="rotate(14 260 98)"
            fill={ochre}
            stroke={ink}
            strokeWidth="2.4"
            animate={{ y: [-6, 6, -6] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
          />
          <motion.polygon
            points="170,-4 183,18 157,18"
            fill="#2563EB"
            stroke={ink}
            strokeWidth="2.4"
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 1.7, ease: 'easeInOut' }}
          />
        </g>
      )}
    </motion.svg>
  );
};
