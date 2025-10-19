
(function(){
    const zimu = document.getElementsByClassName("_Parts_1iu0q_16")[0];
    if (!zimu) {
        console.log("No zimu found")
        return;
    }

    const zimu_list = zimu.getElementsByClassName("_Part_1iu0q_16");
    if (!zimu_list) {
        console.log("No zimu list found")
        return;
    }

    zimu_text = "";

    for (let i = 0; i < zimu_list.length; i++) {
        const time_ = zimu_list[i].getElementsByClassName("_Time_1iu0q_28");
        if (!time_) {
            console.log("No time found for zimu index " + i);
            continue;
        }
        const time = time_[0].innerText;
        const text_span = zimu_list[i].getElementsByClassName("_Content_1iu0q_51");
        if (!text_span) {
            console.log("No text span found for zimu index " + i);
            continue;
        }
        const text = text_span[0].innerText;
        // console.log(time + " " + text);

        zimu_text += time + ": " + text + "";
    }
    console.log(zimu_text);

})();
