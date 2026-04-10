import React, {useEffect, useState} from 'react';
import {Box, Text, render} from 'ink';
import {ProgressBar} from '../src/index.js';

function Gallery() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(current => (current >= 100 ? 0 : current + 0.625));
    }, 55);

    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <Box flexDirection="column">
      <Text bold>ink-fine-progress gallery</Text>
      <Text dimColor>Press Ctrl+C to exit.</Text>

      <Box marginTop={1} flexDirection="column">
        <Text dimColor>1. Sub-character mode (empty is space)</Text>
        <Box width={44}>
          <ProgressBar
            value={progress}
            width="100%"
            color="cyanBright"
            backgroundColor="blackBright"
          />
        </Box>
      </Box>

      <Box marginTop={1} flexDirection="column">
        <Text dimColor>2. Border + left-side percentage</Text>
        <ProgressBar
          value={progress}
          width={36}
          color="yellow"
          backgroundColor="blackBright"
          borderStyle="round"
          percentPosition="left"
        />
      </Box>

      <Box marginTop={1} flexDirection="column">
        <Text dimColor>3. Compatibility offsets (left/right)</Text>
        <ProgressBar
          value={progress}
          width={42}
          left={8}
          right={5}
          showPercent={false}
          color="greenBright"
          backgroundColor="blackBright"
        />
      </Box>

      <Box marginTop={1} flexDirection="column">
        <Text dimColor>4. Classic full-block mode + centered text</Text>
        <Box width={44}>
          <ProgressBar
            value={progress}
            width="100%"
            mode="full"
            color="magentaBright"
            backgroundColor="blackBright"
            backgroundCharacter="░"
            centerText={`${Math.round(progress)}%`}
            showPercent={false}
          />
        </Box>
      </Box>
    </Box>
  );
}

render(<Gallery />);
