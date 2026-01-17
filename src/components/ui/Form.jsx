import axios from "axios";
// import { useGoogleReCaptcha } from 'react-google-recaptcha-v3'
import { toast } from "react-toastify";

const FormComponent = (props) => {
  const { onSubmit, params, onLoadingChange, ...rest } = props;

  // const { executeRecaptcha } = useGoogleReCaptcha()

  const handleSubmit = async (e) => {
    e.preventDefault();

    // if (!executeRecaptcha) return

    onLoadingChange?.(true);

    // const gRecaptchaToken = await executeRecaptcha('inquirySubmit')

    // try {
    // const response = await axios({
    //   method: "post",
    //   url: `/api/captcha`,
    //   data: {
    //     gRecaptchaToken,
    //   },
    //   headers: {
    //     Accept: "application/json, text/plain, */*",
    //   },
    // });

    // if (response.data?.success === true) {
    if (onSubmit) {
      const customEvent = Object.assign(e);

      await onSubmit(customEvent);
    }
    //   } else {
    //     toast.error("Captcha doğrulaması başarısız oldu.");
    //   }
    // } catch (error) {
    //   toast.error("Captcha doğrulaması başarısız oldu.");
    // } finally {
    //   onLoadingChange?.(false);
    // }
  };

  return <form {...rest} onSubmit={handleSubmit} />;
};

export default FormComponent;
