/*
  To add your showreel, set the URL below.

  For a direct video file:
    const showreelUrl = "Videos/ShowReel.mp4";

  For YouTube or Vimeo, replace the placeholder with an embed URL, such as:
    const showreelUrl = "https://www.youtube.com/embed/VIDEO_ID";
*/

const showreelUrl = "Videos/ShowReel.mp4";

const showreelFrame = document.querySelector("#showreelFrame");
const showreelPlaceholder = document.querySelector("#showreelPlaceholder");
const showreelVideo = document.querySelector("#showreelVideo");

if (showreelUrl && showreelFrame && showreelVideo) {
  showreelPlaceholder.hidden = true;
video.src = showreelUrl;

video.addEventListener("error", () => {
  console.error("Video error:", video.error?.code, video.error?.message);
});

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(showreelUrl)) {
    const video = document.createElement("video");
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.src = showreelUrl;
    video.setAttribute("aria-label", "Connor Mcintyre-Granger animation showreel");
    showreelVideo.append(video);
  } else {
    const iframe = document.createElement("iframe");
    iframe.src = showreelUrl;
    iframe.title = "Connor Mcintyre-Granger animation showreel";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    showreelVideo.append(iframe);
  }
}