var CGameMulti = function(oData){
    
    CGameBase.call(this, oData);

    this._oRemoteQuestion;
    this._init();
    
};

CGameMulti.prototype = Object.create(CGameBase.prototype);

CGameMulti.prototype._init = function(){
    CGameBase.prototype._init();
    this._startGame();
};

CGameMulti.prototype._startGame = function(){
    this._initCharacters();
    
    this._oEndPanel.addEventListener(ON_BACK_MENU, this.onExit, this);
    this._oEndPanel.addEventListener(ON_CHECK, this.checkBoard, this);
    this._oEndPanel.addEventListener(ON_RESTART, this._onConfirmRematch, this);
    
    
    this._oInterface.setOpponentIcon(s_oSpriteLibrary.getSprite('player_icon'));
    

    s_oInterface.setPlayersInfo(s_oNetworkManager.getPlayerNickname(), s_oNetworkManager.getEnemyNickname());

    s_oNetworkManager.addEventListener(ON_DISCONNECTION, this.playerDisconnectedFromGame);
};

CGameMulti.prototype._onCharacterRelease = function(iIndex){
    this.chooseCharactersToGuess(iIndex);
};

CGameMulti.prototype.chooseCharactersToGuess = function(iIndex){
    this._iPlayerCharacter = iIndex;

    this._oInterface.setPlayerCharacter(this._iPlayerCharacter);

    this.disableCharacter();
    
    this._oThinking.show();
    
    var oSelection = {iCharIndex:iIndex, playerID: s_oNetworkManager.getPlayerOrderID()};
    //var oJSONData = {};
    //oJSONData[MSG_SELECT_CHARACTER] = oSelection;
    
    s_oNetworkManager.sendMsg(MSG_SELECT_CHARACTER, JSON.stringify(oSelection));
};

CGameMulti.prototype.allCharacterSelected = function(oData){
    var aCharacterList = new Array();
    for(var i=0; i<2; i++){
        var oCharacter = JSON.parse(oData[i]);
        aCharacterList[oCharacter.playerID] = oCharacter.iCharIndex;
    }
    
    if(s_oNetworkManager.isUserA()){
        this._iOpponentCharacter = aCharacterList[1];
        if(this._iStartingPlayer === 0){
            this._oThinking.hide();
            this._oInterface.showMsgBox(TEXT_PLAYER_TURN);
            this._oInterface.enableQuestionGUI();
        }
    }else {
        this._iOpponentCharacter = aCharacterList[0];
        if(this._iStartingPlayer === 1){
            this._oThinking.hide();
            this._oInterface.showMsgBox(TEXT_PLAYER_TURN);
            this._oInterface.enableQuestionGUI();
        }
    }
    
    this._oInterface.setHiddenCharacter(this._iOpponentCharacter);
    
    //this._gameOver();
    
};

CGameMulti.prototype.onPlayerAsking = function(iCurQuestion,iQuestionIndex){
    s_oGame.playerAskQuestion(iCurQuestion,iQuestionIndex);
};

CGameMulti.prototype.playerAskQuestion = function(iCurQuestion,iQuestionIndex){
    this._oThinking.show();
    this._oThinking.setMsg(this._aPlayerQuestions[iCurQuestion].question);
    
    var oSelection = {iCurQuestion: iCurQuestion, iQuestionIndex: iQuestionIndex};
    var oJSONData = {};
    oJSONData[MSG_ASK_QUESTION] = oSelection;

    s_oNetworkManager.sendMsg(MSG_ASK_QUESTION, JSON.stringify(oJSONData));
    /*
    
    */
};

CGameMulti.prototype.showQuestionFromOpponent = function(oRemoteQuestion){
    this._oThinking.hide();
    
    //CHOOSE A QUESTION FOR CPU
    var iQuestionIndex = oRemoteQuestion.iCurQuestion;

    ///////////////////////////////////////////////
    this._iCurOpponentQuestion = this._aOpponentQuestions[iQuestionIndex].index;

    this._oInterface.showOpponentPanel(this._aOpponentQuestions[iQuestionIndex].question);

    this._aOpponentHistoryQuestion.push(this._iCurOpponentQuestion);
    
    this._oRemoteQuestion = oRemoteQuestion;
    
    this._aOpponentQuestions.splice(iQuestionIndex,1);
};

CGameMulti.prototype.showAnswerResults = function(oRemoteAnswer){
    var iCurQuestion = oRemoteAnswer.iCurQuestion;
    var iQuestionIndex = oRemoteAnswer.iQuestionIndex;

    var aCharacters = s_oGuessSettings.getCharacterLinked(iQuestionIndex);

    var bFound = this.checkIfCharacterInArray(this._iOpponentCharacter,aCharacters);

    var iNumSelectable = this.findDeselectedCharacter();

    var iNumCharacterDeselected = 0;
    if(bFound){
        for(var k=0;k<this._aOpponentCharacters.length;k++){
            if( this.checkIfCharacterInArray(k,aCharacters) === false && this._aOpponentCharacters[k].isUnselectable() === false ){
               this._aOpponentCharacters[k].unselect();
               iNumCharacterDeselected++;
            }
        }
    }else{
        for(var k=0;k<aCharacters.length;k++){
            if(this._aOpponentCharacters[aCharacters[k]].isUnselectable() === false){
                this._aOpponentCharacters[aCharacters[k]].unselect();
                iNumCharacterDeselected++;
            }
        }
    }

    var iPerc = (iNumCharacterDeselected * 100)/iNumSelectable;

    if(iPerc > 60){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_3);
        this._iScore += 100;
    }else if (iPerc > 40){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_2);
        this._iScore += 40;
    }else if(iPerc > 26){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_1);
        this._iScore += 10;
    }

    this._oInterface.refreshScore(this._iScore);

    //REMOVE THIS QUESTION FROM LIST
    this._aPlayerQuestions.splice(iCurQuestion,1);
    
    
    this._oThinking.hide();

    if(this.checkIfPlayerWins()){
        this._win();
    } else {
        setTimeout(function(){
            s_oGame._oThinking.setMsg(TEXT_THINKING);
            if(!s_oInterface.isOpponentPanelShown()){
                s_oGame._oThinking.show();
            }
        },TIME_CPU_QUESTION);
    }
};

CGameMulti.prototype.checkIfPlayerReplyIsCorrect = function(bReply){
    var aCharacters = s_oGuessSettings.getCharacterLinked(this._iCurOpponentQuestion);

    var bFound = this.checkIfCharacterInArray(this._iPlayerCharacter,aCharacters);

    if(bFound !== bReply){
        //USER GAVE THE WRONG ANSWER
        this._oInterface.showWrongReply();
    }else{
        if(bFound){
            for(var k=0;k<this._aPlayerCharacters.length;k++){
                if( this.checkIfCharacterInArray(k,aCharacters) === false ){
                    this._aPlayerCharacters[k].gotoAndStop("disable");
                }
            }
        }else{
            for(var k=0;k<aCharacters.length;k++){
                this._aPlayerCharacters[aCharacters[k]].gotoAndStop("disable");
            }
        }

        this._oInterface.hideOpponentPanel();

        if(this.checkIfOpponentWins()){
            this._gameOver();
        }else{
            this._oInterface.enableQuestionGUI();
        }
        
        var oJSONData = {};
        oJSONData[MSG_SEND_ANSWER] = this._oRemoteQuestion;

        s_oNetworkManager.sendMsg(MSG_SEND_ANSWER, JSON.stringify(oJSONData));
        
    }
};

CGameMulti.prototype.unload = function(){

    s_oNetworkManager.addEventListener(ON_DISCONNECTION, function(){});
};

CGameMulti.prototype.onExit = function(){
    $(s_oMain).trigger("show_interlevel_ad");

    this.unload();
    $(s_oMain).trigger("end_session");

    s_oMain.gotoMenu();
    
    s_oNetworkManager.disconnect();
    
    s_oCrazyApiManager.showMidAds();
    s_oCrazyApiManager.addEventListener(ON_ADS_STARTED, function(){
        s_oMain.stopUpdate();
    }, this);
    s_oCrazyApiManager.addEventListener(ON_ADS_FINISHED, function(){
        s_oMain.startUpdate();
        s_oCrazyApiManager.hideLoadingPanel();
        
        s_oMain.gotoMenu();
    }, this);
    s_oCrazyApiManager.addEventListener(ON_ADS_ERROR, function(){
        s_oMain.startUpdate();
        
        setTimeout(function(){
            s_oCrazyApiManager.hideLoadingPanel();

            s_oMain.gotoMenu();
        },1000);
    }, this);
};

CGameMulti.prototype._gameOver = function(){  
    playSound("gameover",1,false);

    this._oThinking.hide();
    
    this._oEndPanel.show(TEXT_LOSE,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    this._oEndPanel.changeOpponentName(s_oNetworkManager.getEnemyNickname() + "\n"+ TEXT_CHARACTER);
    
    $(s_oMain).trigger("end_level",1);
    
    s_oCrazyApiManager.setGamePlayStart(false);
    
    var bWinnerUserA = false;
    if(!s_oNetworkManager.isUserA()){
        bWinnerUserA = true;
    }
    s_oNetworkManager.sendMsg(MSG_END_MATCH, bWinnerUserA);
    
};

CGameMulti.prototype._win = function(){
    playSound("win",1,false);

    this._iScore += 500;
    this._oInterface.refreshScore(this._iScore);

    this._oThinking.hide();

    this._oEndPanel.show(TEXT_WIN,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    this._oEndPanel.changeOpponentName(s_oNetworkManager.getEnemyNickname() + "\n"+ TEXT_CHARACTER);
    
    s_oCrazyApiManager.setGamePlayStart(false);
    s_oCrazyApiManager.setHappyTime();
    
    var bWinnerUserA = false;
    if(s_oNetworkManager.isUserA()){
        bWinnerUserA = true;
    }
    s_oNetworkManager.sendMsg(MSG_END_MATCH, bWinnerUserA);
};

CGameMulti.prototype.checkBoard = function(){ 
    
    var oClickPanel = new createjs.Shape();
    oClickPanel.graphics.beginFill("rgba(0,0,0,0.4)").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    oClickPanel.on("click", s_oGame.returnToEndPanel, s_oGame, true, oClickPanel);
    s_oStage.addChild(oClickPanel);
    
    this._oEndPanel.hide();
};

CGameMulti.prototype.returnToEndPanel = function(evt, oClickPanel){ 
    s_oStage.removeChild(oClickPanel);
    this._oEndPanel.reShow();
};

CGameMulti.prototype.showRematchQuestion = function(){ 

};

CGameMulti.prototype._onConfirmRematch = function(){ 
    $(s_oMain).trigger("show_interlevel_ad");
    
    this._oEndPanel.changeMessage(TEXT_WAIT_OPPONENT);
    this._oEndPanel.hideButtons();
    
    s_oNetworkManager.sendMsg(MSG_ACCEPT_REMATCH, "");
};

CGameMulti.prototype.onOpponentRefuseRematch = function(){ 
    
    this._oEndPanel.changeMessage(TEXT_OPPONENT_LEFT);
    this._oEndPanel.showButtons();
    this._oEndPanel.hideRestartButton();
    //this._oEndPanel.centerRemainingButtons();
    
};

CGameMulti.prototype.onOpponentAcceptRematch = function(){     
   
    this._oEndPanel.showButtons();
    this._oEndPanel.hide();
    
    s_oGame.restart();
    
};

CGameMulti.prototype.playerDisconnectedFromGame = function(){
    
    //if(this._oEndPanel){
        s_oGame._win();
        
        s_oGame._oThinking.hide();
        s_oGame._oEndPanel.changeMessage(TEXT_OPPONENT_LEFT);
        s_oGame._oEndPanel.showButtons();
        s_oGame._oEndPanel.hideRestartButton();
        //s_oGame._oEndPanel.centerRemainingButtons();
        
        
    //}
    
    s_oNetworkManager.sendMsg(MSG_DISCONNECTION, "");
};

CGameMulti.prototype.opponentLeftTheGame = function(){
    
    //if(this._oEndPanel){
        s_oGame._win();

        s_oGame._oThinking.hide();
        s_oGame._oEndPanel.changeMessage(TEXT_OPPONENT_LEFT);
        s_oGame._oEndPanel.showButtons();
        s_oGame._oEndPanel.hideRestartButton();
        //s_oGame._oEndPanel.centerRemainingButtons();
        
        
    //}

    if(s_oNetworkManager.isUserA()){
        //this._oEndPanel.setExplMsg(TEXT_WINS.format(WHITE));
    } else {
        //this._oEndPanel.setExplMsg(TEXT_WINS.format(BLACK));
    }
    
};