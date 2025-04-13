import { create } from "zustand";

interface SCameraFeedStore {
  cameras: {
    status: boolean;
    label: string;
    bitrate: number;
    url?: string;
    buffering?: boolean;
  }[];
  setCameraStatus: (index: number, status: boolean) => void;
  setCameraBuffering: (index: number, buffering: boolean) => void;
  openCameraIndex: string | null;
  setOpenCameraIndex: (index: string | null) => void;
}

export const useCameraFeed = create<SCameraFeedStore>((set) => ({
  cameras: [
    {
      status: false,
      label: "Science Camera",
      bitrate: 232,
      url: "https://kan11w.media.kan.org.il/hls/live/2105694/2105694/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 1",
      bitrate: 120,
      url: "https://kan23.media.kan.org.il/hls/live/2024691/2024691/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 2",
      bitrate: 120,
      url: "https://makan.media.kan.org.il/hls/live/2024680/2024680/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 3",
      bitrate: 120,
      url: "https://bcovlive-a.akamaihd.net/ecf224f43f3b43e69471a7b626481af0/eu-central-1/5377161796001/playlist.m3u8",
    },
    { status: false, label: "Reverse Camera", bitrate: 232 },
    { status: false, label: "Arm Control", bitrate: 120 },
  ],
  setCameraStatus: (index, status) =>
    set((state) => {
      const cameras = state.cameras.map((camera, i) => {
        if (i === index) {
          return { ...camera, status };
        }
        return camera;
      });
      return { cameras };
    }),
  openCameraIndex: null,
  setOpenCameraIndex: (id) =>
    set({
      openCameraIndex: id,
    }),
  setCameraBuffering: (index, buffering) =>
    set((state) => ({
      cameras: state.cameras.map((camera, i) =>
        i === index ? { ...camera, buffering } : camera,
      ),
    })),
}));
