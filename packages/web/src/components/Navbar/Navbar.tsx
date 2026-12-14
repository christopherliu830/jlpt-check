import React from 'react';
import { Flex, Spacer, useBreakpointValue } from '@chakra-ui/react';
import { useNavigate } from 'react-router';

import { Logo } from '../Logo/Logo';

export function Navbar(): React.ReactElement {
  const navigate = useNavigate();
  const collapsed = useBreakpointValue({ base: true, md: false });

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <Flex
      w="100%"
      bg="violet.700"
      color="white"
      padding="4px 8px"
      boxShadow="0 0 16px 0 rgba(0, 0, 0, 0.2)"
      alignItems="center"
    >
      <Logo fontSize="4xl" onClick={handleLogoClick} />
      {!collapsed && (
        <>
          <Spacer />
        </>
      )}
    </Flex>
  );
}
