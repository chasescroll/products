"use client";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import React, { useState } from "react";
import useCustomTheme from "@/hooks/useTheme";
import { ShareType } from "@/types/share";
import Qr_code from "@/features/share/components/qrCode";
import SendMesageModal from "@/features/share/components/sendToAppUser";
import SendMessage from "@/features/share/components/sendMessageModal";
import { useModal } from "@/store/useRootModalStore";
import { HiOutlineShare } from "react-icons/hi";
import { useColorMode } from "@/components/ui/color-mode";

interface Props {
  id: any;
  size?: string;
  isprofile?: boolean;
  istext?: boolean;
  type: ShareType;
  eventName?: string;
  data?: any;
  showText?: boolean;
  home?: boolean;
  notext?: boolean;
  community?: boolean;
  color?: string;
  newbtn?: boolean,
  name?: string
  affiliateID?: string
}

function ShareEvent(props: Props) {
  const {
    id,
    size,
    isprofile,
    istext,
    eventName,
    data,
    showText = true,
    home,
    notext,
    community,
    color,
    newbtn,
    affiliateID
  } = props;

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(1);

  const {
    bodyTextColor,
    mainBackgroundColor,
    secondaryBackgroundColor
  } = useCustomTheme()

  const { colorMode } = useColorMode();

  const CloseModal = () => {
    setOpen(false);
    setTab(1);
  };

  const clickHandler = (event: any) => {
    event.stopPropagation();
    setOpen(true);
  };


  const handler = (event: any) => {
    event.stopPropagation();
  };

  useModal({
    open,
    close: CloseModal,
    closeBtn: tab === 3 ? false : true,
    children: (
      <Flex w={"full"} pos={"relative"} zIndex={"10"} bgColor={secondaryBackgroundColor} flexDir={"column"} gap={"3"} py={tab !== 3 ? "3" : "0px"} rounded={"lg"} >
        {tab !== 3 && (
          <Text textAlign={"center"} fontWeight={"semibold"} fontSize={"lg"} >
            {tab === 1 ? "Share" : tab === 2 ? "Share with friends" : ""}
          </Text>
        )}
        {tab === 1 && (
          <SendMessage
            data={data}
            isprofile={isprofile}
            type={props.type}
            id={id}
            click={setTab}
            eventName={eventName}
            affiliateID={affiliateID}
          />
        )}
        {tab === 2 && (
          <SendMesageModal
            type={props.type}
            isprofile={isprofile}
            id={id}
            onClose={CloseModal}
            affiliateID={affiliateID}
          />
        )}
        {tab === 3 && <Qr_code affiliateID={affiliateID} type={props?.type} data={data} close={CloseModal} id={id} />}
      </Flex>
    ),
  });

  return (
    <Flex onClick={handler}>
      {!community && (
        <Box
          width={"fit-content"}
          zIndex={"5"}
          mt={size === "18px" ? "10px" : "0px"}
        >
          {isprofile && !istext && (
            <Box mt={"2px"} onClick={(e: any) => clickHandler(e)} cursor={"pointer"}>
              <HiOutlineShare color={bodyTextColor} />
            </Box>
          )}
          {isprofile && istext && (
            <Text onClick={(e: any) => clickHandler(e)} cursor={"pointer"}>
              Share
            </Text>
          )}
          {!isprofile && (
            <>
              {home && (
                <Flex
                  onClick={(e: any) => clickHandler(e)}
                  as="button"
                  w={"41px"}
                  height={"44px"}
                  justifyContent={"center"}
                  flexDir={"column"}
                  alignItems={"center"}
                >
                  <Flex
                    width={"24px"}
                    h={"30px"}
                    justifyContent={"center"}
                    alignItems={"center"}
                  >
                    <HiOutlineShare color={bodyTextColor} />
                  </Flex>
                  {!notext && (
                    <Text
                      color={
                        colorMode === "light" ? "#00000099" : bodyTextColor
                      }
                      fontFamily={"DM-Bold"}
                      fontSize="10px"
                    >
                      share
                    </Text>
                  )}
                </Flex>
              )}
              {!home && (
                <Box
                  onClick={(e: any) => clickHandler(e)}
                  cursor={"pointer"}
                  display={"flex"}
                  alignItems={"center"}
                  flexDir={"column"}
                  bgColor={mainBackgroundColor}
                  p={"1"}
                  justifyContent={"center"}
                  w={"24px"}
                  h={"24px"}
                  rounded={"md"}
                >
                  {newbtn && (
                    <HiOutlineShare
                      width={size ? size : "24px"}
                      color={color ? colorMode !== "light" ? "#3C41F0" : color : colorMode === "light" ? "#3C41F0" : bodyTextColor}
                    />
                  )}
                  {!newbtn && (
                    <HiOutlineShare
                      size={size ? size : "14px"}
                      color={color ? colorMode !== "light" ? "#3C41F0" : color : colorMode === "light" ? "#3C41F0" : bodyTextColor}
                    />
                  )}
                  {showText && (
                    <Text
                      color={colorMode === "light" ? "#3C41F0" : bodyTextColor}
                      fontSize={"9px"}
                      fontWeight={"semibold"}
                    >
                      share
                    </Text>
                  )}
                </Box>
              )}
            </>
          )}
        </Box>
      )}
      {community && (
        <Button onClick={() => setOpen(true)} w={"76px"} h={"64px"} display={"flex"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} p={"0px"} bg={mainBackgroundColor} rounded={"12px"} style={{ boxShadow: "0px 1px 3px 1px #0000001A" }} outline={"none"} _hover={{ backgroundColor: mainBackgroundColor }} >
          <Flex justifyContent={"center"} alignItems={"center"} w={"30px"} color={"#5D70F9"} h={"30px"} >
            <HiOutlineShare color={"#5D70F9"} />
          </Flex>
          <Text fontWeight={"500"} fontSize={"13px"} textAlign={"center"} color={"#5D70F9"} >Share</Text>
        </Button>
      )}
    </Flex>
  );
}

export default ShareEvent;
