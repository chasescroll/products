"use client"
import { Box, Button, Flex } from '@chakra-ui/react' 
import React, { useState } from 'react'
import { MapView } from '@/features/map/components'
import useCustomTheme from '@/hooks/useTheme'
import { EXTERNAL_LINKS } from '@/constants/urls'

interface Props {
    latlng: string, 
    height?: string
}

function EventMap(props: Props) {
    const {
        latlng,
        height
    } = props
 
    const [myLocation, setMyLocation] = useState({
        lat: 0,
        lng: 0,
    }) 
     
    const [marker, setMarker] = React.useState({} as any)  

    const {
        primaryColor
    } = useCustomTheme()

    return (
        <Flex mb={"8"} >
            {latlng && (
                <Flex w={"full"} flexDirection={["column-reverse", "column-reverse", "column-reverse", "column-reverse", "column-reverse"]} gap={"2"} alignItems={["end", "end", "end", "end", "end"]} >
                    <Box width={"full"} as='button' >
                        <MapView view={true} zoom={15} marker={marker} setMarker={setMarker} setMyLocat={setMyLocation} hidesearch={true} latlng={latlng} height={height ?? '30vh'} />
                    </Box>
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={EXTERNAL_LINKS.GOOGLE_MAPS_DIRECTIONS(
                            Number(myLocation?.lat),
                            Number(myLocation?.lng),
                            Number(latlng.split(" ")[0]),
                            Number(latlng.split(" ")[1])
                        )}
                    >
                        <Button width={"fit-content"} rounded={"full"} bg={primaryColor} px={"5"} height={"40px"} color={"white"} fontSize={"sm"} fontWeight={"semibold"} >Direction</Button>
                    </a>
                </Flex>
            )}
        </Flex>
    )
}

export default EventMap
