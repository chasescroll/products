 
import httpService from "@/lib/httpService";
import { URLS } from "@/lib/legacyUrls";
import { useDetails } from "@/store/useUserDetails";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Cookies from "js-cookie"

const useGetUser = () => {
 
    // const [user, setUser] = React.useState<IUser | null>(null);
    const { setAll, email, user } = useDetails((state) => state);
    const [show, setShow] = useState(false)

    const { mutate: fetchData, isPending: isLoading } = useMutation({
        mutationKey: ['userInfo'],
        mutationFn: () =>
            httpService.get(`${URLS.GET_USER_PRIVATE_PROFILE}`),
        onSuccess: (data: any) => {

            // setUser(data.data);

            setAll({
                user: data?.data,
                userId: data?.data?.userId,
                firstName: data?.data?.firstName,
                lastName: data?.data?.lastName,
                email: data?.data?.email,
                dob: data?.data?.dob,
                username: data?.data?.username,
            });
            Cookies.set("userId", data?.data?.userId)
        }, 
        onError: () => {
            setShow(true)
        }
    });

    useEffect(() => {
        if (!email) {
            fetchData();
        }
    }, [email]) 

    return {
        user,
        isLoading,
        show,
        setShow
    };
}

export default useGetUser