import React, {useEffect, useState} from 'react';
import {Box, Text, render, useApp} from 'ink';
import {ProgressBar} from '../src/index.js';

function BasicExample() {
  const [progress, setProgress] = useState(0);
  const {exit} = useApp();

  useEffect(() => {
    if (progress >= 100) {
      const doneTimer = setTimeout(exit, 600);
      return () => {
        clearTimeout(doneTimer);
      };
    }

    const timer = setTimeout(() => {
      setProgress(current => Math.min(100, current + 1.25));
    }, 40);

    return () => {
      clearTimeout(timer);
    };
  }, [progress, exit]);

  return (
    <Box flexDirection="column">
      <Text bold>Basic progress demo</Text>
      <Text dimColor>Auto exits when complete.</Text>
      <Box width={40}>
        <ProgressBar
          value={progress}
          width="100%"
          color="whiteBright"
          backgroundColor="cyan"
        />
      </Box>
    </Box>
  );
}

render(<BasicExample />);
