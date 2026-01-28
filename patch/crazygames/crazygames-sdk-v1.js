ClonerLog || (ClonerLog = console.log);


CrazyGames= new function() {
    this.CrazySDK= function() {
        this.getInstance= function() {
            ClonerLog("CrazyGames.CrazySDK.getInstance");

            this.requestAd=  async function(type = "midgame") {
                setTimeout(() => {
                    this.callListeners && this.callListeners("adFinished", { adType: type });
                }, 100);
                ClonerLog("CrazyGames.CrazySDK.getInstance.requestAd");
                return Promise.resolve();
            };

            this.requestBanner = async function() {
                ClonerLog("CrazyGames.CrazySDK.getInstance.requestBanner");
                return Promise.resolve();
            };

            this.postMessage = function(type, data) {
                ClonerLog("CrazyGames.CrazySDK.getInstance.postMessage", type, data);
                this.callListeners?.("adFinished", { adType: data?.adType });
                return;
            }
        }
    }
}