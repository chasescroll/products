"use client"
import useCustomTheme from '@/hooks/useTheme'
import { Box, Button, Flex, Portal, Switch, Text, Menu } from '@chakra-ui/react'
import { LogoutCurve, SearchNormal1, Setting, Warning2 } from 'iconsax-react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import Cookies from "js-cookie"
import { useColorMode } from '../ui/color-mode'
import { DASHBOARDPAGE_URL, LANDINGPAGE_URL } from '@/helpers/services/urls'
import { DashboardMenuIcon, LoginTwo } from '@/svg'
import { NewChatIcon, NotificationIcon } from '@/svg/sidebarIcons'
import { useModal } from '@/helpers/store/useRootModalStore'
import { IoClose } from 'react-icons/io5'

export default function DashboardMenuBtn() {
    const [open, setOpen] = useState(false)
    const [show, setShow] = useState(false)

    const {
        bodyTextColor,
        primaryColor,
        mainBackgroundColor
    } = useCustomTheme()

    const router = useRouter()
    const { colorMode, toggleColorMode } = useColorMode();
    const token = Cookies.get("chase_token")

    const handleClick = (item: string) => {
        if (item === "logout") {
            Cookies.remove("chase_token")
            window.location.href = `${LANDINGPAGE_URL}/logout`;
        } else {
            window.location.href = `${DASHBOARDPAGE_URL}/${item}?token=${token}&theme=${colorMode}`;
        }

        setOpen(false)
    }

    // const logout = async () => {
    //     window.location.href = `${LANDINGPAGE_URL}/logout`;
    // }

    const clickHandler = () => { 
        Cookies.remove("chase_token")
        window.location.href = `${LANDINGPAGE_URL}/logout`;
        setOpen(false)
    }

    useModal({
        size: "xs",
        open: show,
        close: () => setShow(false),
        children: (
            <Flex
                width={"100%"}
                height={"100%"}
                justifyContent={"center"}
                gap={6}
                rounded={"lg"}
                flexDirection={"column"}
                bgColor={mainBackgroundColor}
                p={"6"}
                alignItems={"center"}
            >
                <Flex
                    borderRadius={"full"}
                    justifyContent={"center"}
                    bg="#df26263b"
                    alignItems={"center"}
                >
                    <LoginTwo />
                </Flex>
                <Text fontWeight={"600"} >
                    Are you sure you want to logout?
                </Text>
                <Flex justifyContent={"center"} flexDirection={"column-reverse"} roundedBottom={"lg"} gap={"3"} width={"100%"}>
                    <Button
                        borderColor={primaryColor}
                        borderWidth={"1px"}
                        width="full"
                        maxW={"370px"}
                        fontWeight={"600"}
                        outline={"none"}
                        _hover={{ backgroundColor: "white" }}
                        bg={"white"}
                        rounded={"full"}
                        height={"45px"}
                        color={primaryColor}
                        onClick={() => setShow(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        borderColor={"red"}
                        borderWidth={"1px"}
                        rounded={"full"}
                        _hover={{ backgroundColor: "red" }}
                        bg="red"
                        width="full"
                        maxW={"370px"}
                        fontWeight={"600"}
                        height={"45px"}
                        color="white"
                        onClick={clickHandler}
                    >
                        Log out
                    </Button>
                </Flex>
            </Flex>
        ),
    })

    return (
        <Box w={"fit-content"} h={"fit-content"} >
            {/* <Box as='button' mt={"8px"} onClick={() => setOpen(true)} >
                <DashboardMenuIcon color={bodyTextColor} />
            </Box> */}
            {/* {open && (
                <Flex zIndex={"1300"} position={"fixed"} top={"70px"} flexDir={"column"} right={"2"} maxW={"170px"} w={"full"} py={"4"} px={"4"} bg={mainBackgroundColor} rounded={'8px'} >
                    <Flex zIndex={20} flexDir={"column"} gap={"3"}  >

                        <Flex onClick={() => handleClick("/dashboard/chats")} h={"20px"} gap={"1"} alignItems={"center"} as='button' >
                            <Flex justifyContent={"center"} w={"20px"} >
                                <NewChatIcon />
                            </Flex>
                            <Text fontSize={"12px"} >Message</Text>
                        </Flex>
                        <Flex onClick={() => handleClick("/dashboard/explore")} h={"20px"} gap={"1"} alignItems={"center"} as='button' >
                            <Flex justifyContent={"center"} w={"20px"} >
                                <SearchNormal1 color={bodyTextColor} size={"20px"} />
                            </Flex>
                            <Text fontSize={"12px"} >Explore</Text>
                        </Flex>

                        <Flex w={"full"} h={"20px"} gap={"2"} alignItems={"center"} >
                            <Box>
                                <Switch.Root
                                    size={"lg"}
                                    checked={colorMode === 'dark'}
                                    onCheckedChange={() => toggleColorMode()}
                                >
                                    <Switch.HiddenInput />
                                    <Switch.Control />
                                </Switch.Root>
                            </Box>

                            <Text fontSize={"12px"} >Dark Mode</Text>
                        </Flex>
                        <Flex onClick={() => handleClick("/dashboard/settings")} h={"20px"} gap={"2"} alignItems={"center"} as='button' >
                            <Flex justifyContent={"center"} w={"20px"} >
                                <Setting color={bodyTextColor} size={"20px"} />
                            </Flex>
                            <Text fontSize={"12px"} >Settings</Text>
                        </Flex>
                        <Flex gap={"2"} onClick={() => handleClick("logout")}  >
                            <Flex justifyContent={"center"} w={"20px"} >
                                <LogoutCurve color='red' size={'20px'} variant='Outline' />
                            </Flex>
                            <Text fontSize={"12px"} >Log Out</Text>
                        </Flex>
                    </Flex>
                </Flex>
            )} */}
            {/* {open && (
                <Box position={"fixed"} onClick={() => setOpen(false)} inset={'0px'} zIndex={"20"} bg={"black"} opacity={"50%"} />
            )} */}
            <Menu.Root open={open} >
                <Menu.Trigger asChild>
                    <Box cursor={"pointer"} mt={"8px"} onClick={() => setOpen((prev)=> !prev)} >
                        {open ? 
                            <Flex w={"40px"} justifyContent={"center"} >
                                <IoClose size={"25px"} color={bodyTextColor} />
                            </Flex> :
                            <DashboardMenuIcon color={bodyTextColor} />
                        }
                    </Box>
                </Menu.Trigger>
                <Portal>
                    <Menu.Positioner>
                        <Menu.Content>
                            <Menu.Item onClick={() => handleClick("/dashboard/chats")} px={"2"} py={"1"} gap={"1"} alignItems={"center"} display={"flex"} value='message' >
                                {/* <Flex  as='button' > */}
                                <Flex justifyContent={"center"} w={"20px"} >
                                    <NewChatIcon />
                                </Flex>
                                <Text fontSize={"12px"} >Message</Text>
                                {/* </Flex> */}
                            </Menu.Item>
                            <Menu.Item onClick={() => handleClick("/dashboard/explore")} px={"2"} py={"1"} gap={"1"} alignItems={"center"} display={"flex"} value='explore' >
                                <Flex justifyContent={"center"} w={"20px"} >
                                    <SearchNormal1 color={bodyTextColor} size={"20px"} />
                                </Flex>
                                <Text fontSize={"12px"} >Explore</Text>
                            </Menu.Item>
                            <Menu.Item px={"2"} py={"1"} gap={"1"} alignItems={"center"} display={"flex"} value='dark' >
                                <Box>
                                    <Switch.Root
                                        size={"lg"}
                                        checked={colorMode === 'dark'}
                                        onCheckedChange={() => toggleColorMode()}
                                    >
                                        <Switch.HiddenInput />
                                        <Switch.Control />
                                    </Switch.Root>
                                </Box>
                                <Text fontSize={"12px"} >Dark Mode</Text>
                            </Menu.Item>
                            <Menu.Item onClick={() => handleClick("/dashboard/settings")} px={"2"} py={"1"} gap={"1"} alignItems={"center"} display={"flex"} value='setting' >
                                <Flex justifyContent={"center"} w={"20px"} >
                                    <Setting color={bodyTextColor} size={"20px"} />
                                </Flex>
                                <Text fontSize={"12px"} >Settings</Text>
                            </Menu.Item>
                            <Menu.Item onClick={() => {setShow(true), setOpen(false)}} px={"2"} py={"1"} gap={"1"} alignItems={"center"} display={"flex"} value='logout' >
                                <Flex justifyContent={"center"} w={"20px"} >
                                    <LogoutCurve color='red' size={'20px'} variant='Outline' />
                                </Flex>
                                <Text fontSize={"12px"} >Log Out</Text>
                            </Menu.Item>
                        </Menu.Content>
                    </Menu.Positioner>
                </Portal>
            </Menu.Root>
        </Box>
    )
}
