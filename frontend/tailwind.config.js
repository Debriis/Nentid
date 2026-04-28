export default {
  content: ["./index.html","./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"','sans-serif'],
        body: ['"DM Sans"','sans-serif'],
        mono: ['"JetBrains Mono"','monospace']
      },
      colors: {
        nx: {
          bg:'#060A12', surface:'#0C1120', card:'#101828',
          border:'#1A2640', accent:'#00C2FF', accent2:'#6C5CE7',
          green:'#00D68F', red:'#FF4D6D', text:'#E2E8F0', muted:'#64748B'
        }
      }
    }
  },
  plugins: []
}
