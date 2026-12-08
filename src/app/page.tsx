import { Suspense } from "react";
import { Flex } from "@chakra-ui/react";
import { LoginSpinner } from "@/components/shared";

export default function Home() {
  return (
    <Flex w={"full"} h={"100vh"}>
      <Suspense fallback={null}>
        <LoginSpinner />
      </Suspense>
    </Flex>
  );
}
