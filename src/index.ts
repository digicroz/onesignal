import axios from "axios";

type TPushNotificationToAllUsers = {
  message: string;
  heading: string;
  onClickLink: string;
  thumbnailUrl: string;
  oneSignalAppId: string;
  oneSignalApiKey: string;
};

export const pushNotificationToAllUsers = ({
  heading,
  message,
  onClickLink,
  oneSignalApiKey,
  oneSignalAppId,
  thumbnailUrl = "",
}: TPushNotificationToAllUsers): Promise<{
  status: "error" | "success";
  message: string;
}> => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises, no-async-promise-executor
  return new Promise(async (resolve, reject) => {
    try {
      const priorityInt = 10;

      console.log(priorityInt);
      //validation

      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        Authorization: `Basic ${oneSignalApiKey}`,
      };

      const data = {
        app_id: oneSignalAppId,
        headings: {
          en: heading,
        },
        contents: {
          en: message,
        },
        big_picture: thumbnailUrl,

        url: onClickLink,
        priority: priorityInt,
        included_segments: ["All"],
      };

      const response = await axios.post(
        "https://onesignal.com/api/v1/notifications",
        data,
        { headers },
      );
      const res = response.data;
      console.log(res);

      if (res.id) {
        resolve({
          status: "success",
          message: "Notification Sended ",
        });
      }
    } catch (error) {
      if (error?.response?.data?.errors?.length > 0) {
        // eslint-disable-next-line no-ex-assign
        error = error.response.data.errors[0];
      }
      reject({
        status: "error",
        message: "Invalid Onesignal AppId OR Key",
      });
      console.log(error?.response?.data?.errors);
    }
  });
};

async function isExternalIdSubscribed({
  externalId,
  oneSignalApiKey,
  oneSignalAppId,
}) {
  try {
    const response = await axios.get(
      `https://onesignal.com/api/v1/players?app_id=${oneSignalAppId}&external_user_id=${encodeURIComponent(
        externalId,
      )}`,
      {
        headers: {
          Authorization: `Basic ${oneSignalApiKey}`,
        },
      },
    );

    const { players } = response.data;

    // Check if there are any players with the given external ID
    if (players && players.length > 0) {
      // Since external_user_id should be unique, there should be only one player in the list
      const player = players[0];
      const isSubscribed = player.is_subscribed || false;
      return isSubscribed;
    } else {
      // External ID is not found, hence not subscribed
      return false;
    }
  } catch (error) {
    console.error("Error checking subscription status:", error);
    return false; // Assume external ID is not subscribed on error
  }
}
// export const pushNotificationToSpecificUsers = (
//     message: string,
//     heading: string = '',

//     onClickLink: string = '',

//     externalUserIds: string[] = []

// ): Promise<{
//     status: 'error' | 'success';
//     message: string;
// }> => {
//     // eslint-disable-next-line @typescript-eslint/no-misused-promises, no-async-promise-executor
//     return new Promise(async (resolve, reject) => {
//         try {
//             const priorityInt = 5;

//             // console.log(priorityInt);
//             //validation

//             const headers = {
//                 'Content-Type': 'application/json; charset=utf-8',
//                 Authorization: `Basic ${oneSignalApiKey}`,
//             };
//             console.log('externalUserIds');
//             console.log(externalUserIds);

//             // const subscribedExternalUserIds = [];
//             // for (let i = 0; i < externalUserIds.length; i++) {
//             //     const res = await isExternalIdSubscribed({
//             //         externalId: externalUserIds[i],
//             //         oneSignalApiKey: oneSignalApiKey,
//             //         oneSignalAppId: oneSignalAppId,
//             //     });

//             //     if (res) {
//             //         subscribedExternalUserIds.push(`${externalUserIds[i]}`);
//             //     }
//             // }
//             // console.log('subscribedExternalUserIds');
//             // console.log(subscribedExternalUserIds);

//             const data = {
//                 app_id: oneSignalAppId,
//                 headings: {
//                     en: heading,
//                 },
//                 contents: {
//                     en: message,
//                 },

//                 url: onClickLink,
//                 priority: priorityInt,
//                 channel_for_external_user_ids: 'push',
//                 include_external_user_ids: externalUserIds,
//             };

//             const response = await axios.post(
//                 'https://onesignal.com/api/v1/notifications',
//                 data,
//                 { headers }
//             );
//             const res = response.data;
//             console.log(res);

//             if (res.id) {
//                 resolve({
//                     status: 'success',
//                     message: 'Notification Sended ',
//                 });
//             } else {
//                 reject({
//                     status: 'error',
//                     message: res.errors[0],
//                 });
//             }
//         } catch (error) {
//             if (error?.response?.data?.errors?.length > 0) {
//                 // eslint-disable-next-line no-ex-assign
//                 error = error.response.data.errors[0];
//             }
//             reject({
//                 status: 'error',
//                 message: error.response.data.errors[0],
//             });
//             console.log(error?.response?.data?.errors);
//         }
//     });
// };
