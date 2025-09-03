interface LevSparkleProps {
  className?: string;
  fill?: string;
}

export function LevSparkle({ className = "h-4 w-4", fill = "currentColor" }: LevSparkleProps) {
  return (
    <svg 
      width="15" 
      height="15" 
      viewBox="0 0 15 15" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g clipPath="url(#clip0_lev_sparkle)">
        <path 
          d="M14.2019 7.01147C13.2815 7.99791 11.993 10.8184 14.2019 14.2107C13.3143 13.2574 10.6714 11.8832 7.19995 14.0134C8.1204 12.9615 9.38919 10.0884 7.10132 7.01147C8.12047 7.96478 10.9673 9.29916 14.2019 7.01147ZM7.10132 -0.0900879C6.18087 0.896199 4.89237 3.71671 7.10132 7.10913C6.21363 6.1558 3.57067 4.7818 0.0993652 6.91187C1.01982 5.85984 2.28863 2.98679 0.000732422 -0.0900879C1.01985 0.863239 3.86663 2.19779 7.10132 -0.0900879Z" 
          fill={fill}
        />
      </g>
      <defs>
        <clipPath id="clip0_lev_sparkle">
          <rect width="14.2017" height="14.2017" fill="white"/>
        </clipPath>
      </defs>
    </svg>
  );
}